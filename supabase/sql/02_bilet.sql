-- e-Dükkanım · v48 · 02_bilet.sql — mağazaya bağlı müşteri oturum bileti
-- İlke: Müşterinin tarayıcısına Supabase oturumu (access/refresh token) VERİLMEZ.
--   * Bilet: 32 bayt rastgele değer; Edge Function'da üretilir, veritabanında yalnızca SHA-256 özeti saklanır.
--   * Bilet tek bir mağazaya ve tek bir kullanıcıya bağlıdır; mağaza ve kullanıcı her istekte BİLETTEN okunur.
--   * Origin, Host, x-edk-store gibi istemci bilgileri yetki için kullanılmaz (yalnızca kayıt amaçlı saklanır).
--   * Mağaza sahibi ve platform yöneticisi hesapları için müşteri bileti verilmez ve geçerli sayılmaz.
-- İki kez çalıştırılabilir; veri silmez.

-- ---------- 1) Tablolar ----------
create table if not exists public.store_sessions (
  id            uuid primary key default gen_random_uuid(),
  store_id      uuid not null references public.stores(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  token_hash    text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  device_hash   text check (device_hash is null or device_hash ~ '^[0-9a-f]{64}$'),
  remember      boolean not null default false,
  created_at    timestamptz not null default now(),
  last_used_at  timestamptz not null default now(),
  idle_until    timestamptz not null,
  expires_at    timestamptz not null,
  revoked_at    timestamptz,
  revoke_reason text,
  origin        text,
  user_agent    text
);
create index if not exists store_sessions_user_idx on public.store_sessions(user_id, store_id);
create index if not exists store_sessions_dev_idx on public.store_sessions(store_id, user_id, device_hash);
alter table public.store_sessions enable row level security;
revoke all on public.store_sessions from anon, authenticated;

create table if not exists public.login_codes (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references public.stores(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  purpose     text not null check (purpose in ('giris', 'sifre')),
  code_hash   text not null check (code_hash ~ '^[0-9a-f]{64}$'),
  device_hash text,
  session_id  uuid,
  attempts    int not null default 0,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '10 minutes',
  used_at     timestamptz
);
create index if not exists login_codes_user_idx on public.login_codes(user_id, store_id, purpose, created_at desc);
alter table public.login_codes enable row level security;
revoke all on public.login_codes from anon, authenticated;

-- ---------- 2) Yardımcılar (dışarıya kapalı) ----------
-- Personel: herhangi bir mağazanın sahibi ya da platform yöneticisi
create or replace function public._personel(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.stores where owner_id = p_user)
      or exists (select 1 from public.platform_admins where user_id = p_user);
$$;
revoke all on function public._personel(uuid) from public, anon, authenticated;

create or replace function public._hash(p text) returns text
language sql immutable as $$ select encode(sha256(convert_to(coalesce(p, ''), 'UTF8')), 'hex') $$;

-- Bileti çözer; geçersizse 'EDK_OTURUM' ile başlayan hata verir. Kullanıldıkça boşta kalma süresi uzar.
create or replace function public._bilet(p_ticket text) returns public.store_sessions
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions;
begin
  if p_ticket is null or p_ticket !~ '^edkb_[A-Za-z0-9_-]{40,60}$' then
    raise exception 'EDK_OTURUM: Oturumunuz sona erdi; lütfen yeniden giriş yapın.'; end if;
  select * into s from public.store_sessions where token_hash = public._hash(p_ticket);
  if not found or s.revoked_at is not null or s.expires_at <= now() or s.idle_until <= now() then
    raise exception 'EDK_OTURUM: Oturumunuz sona erdi; lütfen yeniden giriş yapın.'; end if;
  if public._personel(s.user_id) then
    raise exception 'EDK_OTURUM: Bu hesapla mağazada müşteri oturumu açılamaz.'; end if;
  if s.last_used_at < now() - interval '1 minute' then
    update public.store_sessions
       set last_used_at = now(),
           idle_until = least(expires_at, now() + case when remember then interval '14 days' else interval '12 hours' end)
     where id = s.id;
  end if;
  return s;
end $$;
revoke all on function public._bilet(text) from public, anon, authenticated;

-- Oturumlu işlemlerde var olan fonksiyonları (place_order, customer_cancel_order) değiştirmeden kullanmak için:
-- işlem süresince auth.uid() biletteki kullanıcıyı gösterir, sonra eski değerine döner.
create or replace function public._kimlik_ayarla(p_user uuid) returns text
language plpgsql as $$
declare old text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', coalesce(p_user::text, ''), true);
  return old;
end $$;
create or replace function public._kimlik_geri(p_old text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', coalesce(nullif(p_old, ''), '{}'), true);
  perform set_config('request.jwt.claim.sub', coalesce((nullif(p_old, '')::jsonb)->>'sub', ''), true);
end $$;
revoke all on function public._kimlik_ayarla(uuid), public._kimlik_geri(text) from public, anon, authenticated;

-- Üyelik kurma (KVKK sürümü + İYS açık tercihi). Bilet ya da doğrulanmış kayıt üzerinden çağrılır.
create or replace function public._uyelik_kur(p_store uuid, p_user uuid, p_ver text, p_iys boolean, p_name text, p_phone text, p_origin text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare pub_v text; ver text; v_strict boolean; c public.customers; em text; isnew boolean; src text;
        ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  if not exists (select 1 from public.stores where id = p_store) then raise exception 'Mağaza bulunamadı.'; end if;
  if not public.store_open(p_store) then raise exception 'Mağaza şu anda üye kabul etmiyor.'; end if;
  if public._personel(p_user) then raise exception 'Mağaza yönetim hesabıyla müşteri üyeliği açılamaz; alışveriş için farklı bir e-posta kullanın.'; end if;
  if p_iys is null then raise exception 'Ticari ileti tercihinizi belirtin.'; end if;
  if length(trim(coalesce(p_name, ''))) not between 3 and 120 then raise exception 'Adınızı ve soyadınızı girin.'; end if;
  if p_ver is null or p_ver !~ '^k[0-9a-f]{32}$' then raise exception 'KVKK aydınlatma metni eksik.'; end if;
  pub_v := public.store_legal_version(p_store, 'kvkk');
  v_strict := coalesce(public.edk_setting('kvkk_strict'), 'false') = 'true';
  if pub_v is not null and pub_v = p_ver then ver := p_ver;
  elsif v_strict then
    if pub_v is null then raise exception 'Mağazanın aydınlatma metni henüz yayımlanmadı; lütfen daha sonra tekrar deneyin.'; end if;
    raise exception 'Aydınlatma metni güncellendi; sayfayı yenileyip yeniden onaylayın.';
  else ver := 'dogrulanmadi:' || p_ver;
  end if;
  select lower(email) into em from auth.users where id = p_user;
  if em is null then raise exception 'Kullanıcı bulunamadı.'; end if;
  perform set_config('edk.bypass', '1', true);
  select not exists (select 1 from public.customers where store_id = p_store and user_id = p_user) into isnew;
  src := case when isnew then 'kayit_formu' else 'onay_yenileme' end;
  insert into public.customers (store_id, user_id, data, kvkk_at, kvkk_version, joined_via, consent_state)
  values (p_store, p_user,
          jsonb_build_object('name', trim(p_name), 'email', em, 'phone', left(trim(coalesce(p_phone, '')), 30),
                             'addresses', '[]'::jsonb, 'favs', '[]'::jsonb, 'iys', p_iys, 'created', ms),
          now(), ver, 'form', 'gecerli')
  on conflict (store_id, user_id) do update
     set kvkk_at = now(), kvkk_version = excluded.kvkk_version, consent_state = 'gecerli',
         data = public.customers.data || jsonb_build_object('iys', p_iys)
  returning * into c;
  insert into public.marketing_consents (store_id, customer_id, channel, granted, source, at)
  select p_store, c.id, ch, p_iys, src, now() from unnest(array['email','sms']) ch
  on conflict (store_id, customer_id, channel) do update
     set granted = excluded.granted, source = excluded.source, at = now(), iys_status = 'bildirilmedi';
  insert into public.consent_log (store_id, customer_id, user_id, kind, kvkk_version, value, source, origin)
  values (p_store, c.id, p_user, 'uyelik', ver, p_iys, src, left(p_origin, 200));
  perform set_config('edk.bypass', '', true);
  return jsonb_build_object('id', c.id, 'consent_state', c.consent_state, 'kvkk_version', c.kvkk_version);
end $$;
revoke all on function public._uyelik_kur(uuid, uuid, text, boolean, text, text, text) from public, anon, authenticated;

-- ---------- 3) Sunucu fonksiyonları (yalnızca service_role; Edge Function'lar çağırır) ----------
create or replace function public.srv_kullanici(p_email text) returns jsonb
language sql stable security definer set search_path = public, auth as $$
  select jsonb_build_object('id', u.id, 'email', lower(u.email), 'personel', public._personel(u.id),
           'confirmed', (to_jsonb(u)->>'email_confirmed_at') is not null or not (to_jsonb(u) ? 'email_confirmed_at'),
           'meta', coalesce(to_jsonb(u)->'raw_user_meta_data', '{}'::jsonb))
    from auth.users u where lower(u.email) = lower(trim(p_email)) limit 1;
$$;
-- Başarılı girişte o kimliğin hatalı deneme sayacı sıfırlanır (IP ve mağaza sayaçları sürer)
create or replace function public.srv_deneme_sil(p_key text) returns void
language sql security definer set search_path = public as $$ delete from public.login_attempts where key = p_key $$;
create or replace function public.srv_personel(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$ select public._personel(p_user) $$;

create or replace function public.srv_magaza(p_store uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', s.id, 'slug', s.slug, 'title', coalesce(s.pub#>>'{company,title}', s.slug),
           'open', public.store_open(s.id),
           'host', coalesce(nullif(s.custom_domain, ''), s.slug || '.' || coalesce((select data->>'domain' from public.platform where id = 1), 'e-dukkanim.com')))
    from public.stores s where s.id = p_store;
$$;

create or replace function public.srv_kvkk_surum(p_body text) returns text
language sql immutable as $$ select case when length(coalesce(p_body, '')) >= 200 then 'k' || md5(p_body) end $$;

create or replace function public.srv_cihaz_tanidik(p_store uuid, p_user uuid, p_device text) returns boolean
language sql stable security definer set search_path = public as $$
  select p_device ~ '^[0-9a-f]{64}$' and exists (
    select 1 from public.store_sessions where store_id = p_store and user_id = p_user and device_hash = p_device
       and created_at > now() - interval '180 days' and coalesce(revoke_reason, '') <> 'sifre');
$$;

create or replace function public.srv_bilet_kaydet(p_store uuid, p_user uuid, p_hash text, p_device text, p_remember boolean, p_origin text, p_ua text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.store_sessions;
begin
  if not exists (select 1 from public.stores where id = p_store) then raise exception 'Mağaza bulunamadı.'; end if;
  if public._personel(p_user) then raise exception 'Mağaza yönetim hesabıyla mağazada müşteri girişi yapılamaz; alışveriş için farklı bir e-posta kullanın.'; end if;
  -- aynı mağazada en fazla 10 açık oturum: en eskiler kapanır
  update public.store_sessions set revoked_at = now(), revoke_reason = 'sinir'
   where id in (select id from public.store_sessions where user_id = p_user and store_id = p_store and revoked_at is null
                 order by last_used_at desc offset 9);
  insert into public.store_sessions (store_id, user_id, token_hash, device_hash, remember, idle_until, expires_at, origin, user_agent)
  values (p_store, p_user, p_hash, nullif(p_device, ''), coalesce(p_remember, false),
          now() + case when p_remember then interval '14 days' else interval '12 hours' end,
          now() + case when p_remember then interval '30 days' else interval '24 hours' end,
          left(p_origin, 200), left(p_ua, 300))
  returning * into s;
  return jsonb_build_object('id', s.id, 'expires_at', s.expires_at, 'remember', s.remember);
end $$;

create or replace function public.srv_bilet(p_ticket text) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare s public.store_sessions;
begin
  s := public._bilet(p_ticket);
  return jsonb_build_object('session_id', s.id, 'store_id', s.store_id, 'user_id', s.user_id,
                            'email', (select lower(email) from auth.users where id = s.user_id));
end $$;

create or replace function public.srv_bilet_iptal(p_user uuid, p_except uuid, p_reason text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update public.store_sessions set revoked_at = now(), revoke_reason = left(p_reason, 40)
   where user_id = p_user and revoked_at is null and (p_except is null or id <> p_except);
  get diagnostics n = row_count; return n;
end $$;

-- Doğrulama kodu: en fazla 5 deneme, 10 dakika; saatte en fazla 5 kod
create or replace function public.srv_kod_olustur(p_store uuid, p_user uuid, p_purpose text, p_code_hash text, p_device text, p_session uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare i uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('kod:' || p_user || ':' || p_store, 0));
  if (select count(*) from public.login_codes where user_id = p_user and store_id = p_store and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Çok fazla kod istendi. Lütfen bir saat sonra tekrar deneyin.'; end if;
  update public.login_codes set used_at = now() where user_id = p_user and store_id = p_store and purpose = p_purpose and used_at is null;
  insert into public.login_codes (store_id, user_id, purpose, code_hash, device_hash, session_id)
  values (p_store, p_user, p_purpose, p_code_hash, nullif(p_device, ''), p_session) returning id into i;
  return i;
end $$;

create or replace function public.srv_kod_kullan(p_id uuid, p_code_hash text, p_purpose text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k public.login_codes;
begin
  select * into k from public.login_codes where id = p_id for update;
  if not found or k.purpose <> p_purpose or k.used_at is not null or k.expires_at <= now() then
    return jsonb_build_object('ok', false, 'neden', 'gecersiz'); end if;
  if k.attempts >= 5 then return jsonb_build_object('ok', false, 'neden', 'kilit'); end if;
  if k.code_hash <> p_code_hash then
    update public.login_codes set attempts = attempts + 1, used_at = case when attempts + 1 >= 5 then now() end where id = k.id;
    return jsonb_build_object('ok', false, 'neden', case when k.attempts + 1 >= 5 then 'kilit' else 'yanlis' end, 'kalan', greatest(0, 4 - k.attempts));
  end if;
  update public.login_codes set used_at = now() where id = k.id;
  return jsonb_build_object('ok', true, 'store_id', k.store_id, 'user_id', k.user_id, 'device_hash', k.device_hash, 'session_id', k.session_id);
end $$;

create or replace function public.srv_uyelik_kur(p_store uuid, p_user uuid, p_ver text, p_iys boolean, p_name text, p_phone text, p_origin text)
returns jsonb language sql security definer set search_path = public as $$
  select public._uyelik_kur(p_store, p_user, p_ver, p_iys, p_name, p_phone, p_origin);
$$;

do $$ declare f text; begin
  foreach f in array array['srv_kullanici(text)', 'srv_personel(uuid)', 'srv_magaza(uuid)', 'srv_kvkk_surum(text)',
    'srv_cihaz_tanidik(uuid,uuid,text)', 'srv_bilet_kaydet(uuid,uuid,text,text,boolean,text,text)', 'srv_bilet(text)',
    'srv_bilet_iptal(uuid,uuid,text)', 'srv_kod_olustur(uuid,uuid,text,text,text,uuid)', 'srv_kod_kullan(uuid,text,text)',
    'srv_uyelik_kur(uuid,uuid,text,boolean,text,text,text)', 'srv_deneme_sil(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- ---------- 4) Müşteri fonksiyonları (bilet ister; tarayıcıdan anon anahtarla çağrılır) ----------
create or replace function public.musteri_ben(p_ticket text) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare s public.store_sessions; c public.customers; m jsonb;
begin
  s := public._bilet(p_ticket);
  select * into c from public.customers where store_id = s.store_id and user_id = s.user_id;
  select coalesce(to_jsonb(u)->'raw_user_meta_data', '{}'::jsonb) into m from auth.users u where u.id = s.user_id;
  return jsonb_build_object(
    'store_id', s.store_id, 'user_id', s.user_id, 'expires_at', s.expires_at,
    'email', (select lower(email) from auth.users where id = s.user_id),
    'meta', jsonb_build_object('name', m->>'name', 'phone', m->>'phone'),
    'customer', case when c.id is null then null else jsonb_build_object('id', c.id, 'data', c.data, 'consent_state', c.consent_state, 'kvkk_at', c.kvkk_at) end,
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'data', o.data) order by o.created_at desc)
                          from public.orders o where o.store_id = s.store_id and o.customer_user = s.user_id), '[]'::jsonb));
end $$;

create or replace function public.musteri_siparisler(p_ticket text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions;
begin
  s := public._bilet(p_ticket);
  return coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'data', o.data) order by o.created_at desc)
                     from public.orders o where o.store_id = s.store_id and o.customer_user = s.user_id), '[]'::jsonb);
end $$;

-- Profil: yalnızca izinli alanlar; gönderilmeyen alan korunur, null gönderilen silinir; sınırlar yalnızca değişen alanda
create or replace function public.musteri_profil_guncelle(p_ticket text, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare s public.store_sessions; c public.customers; d jsonb; k text; v jsonb; em text;
        allowed text[] := array['name','phone','idno','addresses','favs','cart','iys'];
begin
  s := public._bilet(p_ticket);
  if jsonb_typeof(p_patch) is distinct from 'object' then raise exception 'Profil verisi geçersiz.'; end if;
  if pg_column_size(p_patch) > 262144 then raise exception 'Profil verisi çok büyük.'; end if;
  select * into c from public.customers where store_id = s.store_id and user_id = s.user_id for update;
  if not found then raise exception 'Bu mağazada üyeliğiniz bulunmuyor.'; end if;
  d := coalesce(c.data, '{}'::jsonb);
  foreach k in array allowed loop
    if p_patch ? k then
      v := p_patch->k;
      if v = 'null'::jsonb then d := d - k; continue; end if;
      if v is not distinct from c.data->k then continue; end if;
      if k = 'addresses' and (jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 20) then raise exception 'En fazla 20 adres kaydedilebilir.'; end if;
      if k = 'favs' and (jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 500) then raise exception 'Favori listesi çok uzun.'; end if;
      if k = 'cart' and jsonb_typeof(v) <> 'object' then raise exception 'Sepet verisi geçersiz.'; end if;
      if k = 'iys' and jsonb_typeof(v) <> 'boolean' then raise exception 'İleti tercihi geçersiz.'; end if;
      if k = 'name' and (jsonb_typeof(v) <> 'string' or length(v #>> '{}') > 120) then raise exception 'Ad geçersiz.'; end if;
      if k = 'phone' and (jsonb_typeof(v) <> 'string' or length(v #>> '{}') > 30) then raise exception 'Telefon geçersiz.'; end if;
      if k = 'idno' and (jsonb_typeof(v) <> 'string' or length(v #>> '{}') > 20) then raise exception 'T.C. Kimlik No / VKN geçersiz.'; end if;
      d := jsonb_set(d, array[k], v, true);
    end if;
  end loop;
  select lower(email) into em from auth.users where id = s.user_id;
  d := jsonb_set(d, '{email}', to_jsonb(em), true);
  perform set_config('edk.bypass', '1', true);
  update public.customers set data = d where id = c.id returning data into d;   -- customers_sync: TCKN doğrulaması
  perform set_config('edk.bypass', '', true);
  return jsonb_build_object('data', d);
end $$;

create or replace function public.musteri_siparis_ver(p_ticket text, p_store uuid, p_items jsonb, p_info jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions; old text; r jsonb;
begin
  s := public._bilet(p_ticket);
  if p_store is distinct from s.store_id then raise exception 'Bu oturum başka bir mağazaya ait.'; end if;
  old := public._kimlik_ayarla(s.user_id);
  r := public.place_order(s.store_id, p_items, p_info);
  perform public._kimlik_geri(old);
  return r;
end $$;

create or replace function public.musteri_siparis_iptal(p_ticket text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions; old text; r jsonb;
begin
  s := public._bilet(p_ticket);
  if not exists (select 1 from public.orders where id = p_id and store_id = s.store_id and customer_user = s.user_id) then
    raise exception 'Sipariş bulunamadı.'; end if;
  old := public._kimlik_ayarla(s.user_id);
  r := public.customer_cancel_order(p_id);
  perform public._kimlik_geri(old);
  return r;
end $$;

create or replace function public.musteri_puan(p_ticket text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions;
begin
  s := public._bilet(p_ticket);
  return coalesce((select jsonb_agg(jsonb_build_object('kind', l.kind, 'points', l.points, 'order_id', l.order_id, 'order_no', l.order_no, 'at', l.at) order by l.at desc)
                     from (select * from public.loyalty_ledger where store_id = s.store_id and customer_user = s.user_id order by at desc limit 500) l), '[]'::jsonb);
end $$;

create or replace function public.musteri_uyelik_onay(p_ticket text, p_kvkk_body text, p_iys boolean, p_name text, p_phone text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions;
begin
  s := public._bilet(p_ticket);
  if coalesce(length(p_kvkk_body), 0) < 200 then raise exception 'KVKK aydınlatma metni eksik.'; end if;
  return public._uyelik_kur(s.store_id, s.user_id, 'k' || md5(p_kvkk_body), p_iys, p_name, p_phone, coalesce(s.origin, 'bilet'));
end $$;

create or replace function public.musteri_ileti_tercihi(p_ticket text, p_email boolean, p_sms boolean) returns void
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions; c public.customers;
begin
  s := public._bilet(p_ticket);
  select * into c from public.customers where store_id = s.store_id and user_id = s.user_id;
  if c.id is null then raise exception 'Bu mağazada üyeliğiniz bulunmuyor.'; end if;
  insert into public.marketing_consents (store_id, customer_id, channel, granted, source, at) values
    (s.store_id, c.id, 'email', coalesce(p_email, false), 'hesabim', now()), (s.store_id, c.id, 'sms', coalesce(p_sms, false), 'hesabim', now())
  on conflict (store_id, customer_id, channel) do update set granted = excluded.granted, source = 'hesabim', at = now(), iys_status = 'bildirilmedi';
end $$;

create or replace function public.musteri_fatura_yolu(p_ticket text, p_order uuid) returns text
language plpgsql security definer set search_path = public, storage as $$
declare s public.store_sessions; p text;
begin
  s := public._bilet(p_ticket);
  if not exists (select 1 from public.orders where id = p_order and store_id = s.store_id and customer_user = s.user_id) then return null; end if;
  p := s.store_id::text || '/' || p_order::text || '.pdf';
  if not exists (select 1 from storage.objects where bucket_id = 'invoices' and name = p) then return null; end if;
  return p;
end $$;

create or replace function public.musteri_cikis(p_ticket text, p_tumu boolean default false) returns int
language plpgsql security definer set search_path = public as $$
declare s public.store_sessions; n int;
begin
  select * into s from public.store_sessions where token_hash = public._hash(p_ticket) and revoked_at is null;
  if not found then return 0; end if;
  update public.store_sessions set revoked_at = now(), revoke_reason = case when p_tumu then 'cikis_tumu' else 'cikis' end
   where (id = s.id) or (p_tumu and user_id = s.user_id and store_id = s.store_id and revoked_at is null);
  get diagnostics n = row_count; return n;
end $$;

do $$ declare f text; begin
  foreach f in array array['musteri_ben(text)', 'musteri_siparisler(text)', 'musteri_profil_guncelle(text,jsonb)',
    'musteri_siparis_ver(text,uuid,jsonb,jsonb)', 'musteri_siparis_iptal(text,uuid)', 'musteri_puan(text)',
    'musteri_uyelik_onay(text,text,boolean,text,text)', 'musteri_ileti_tercihi(text,boolean,boolean)',
    'musteri_fatura_yolu(text,uuid)', 'musteri_cikis(text,boolean)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

-- ---------- 5) Yetki ayrımı: bir hesap mağaza sahibi ya da yönetici olunca müşteri biletleri kapanır ----------
create or replace function public.trg_personel_bilet_kapat() returns trigger
language plpgsql security definer set search_path = public as $$
declare u uuid := coalesce(to_jsonb(new)->>'owner_id', to_jsonb(new)->>'user_id')::uuid;   -- iki tabloda farklı sütun adı
begin
  update public.store_sessions set revoked_at = now(), revoke_reason = 'personel' where user_id = u and revoked_at is null;
  return new;
end $$;
drop trigger if exists stores_personel_bilet on public.stores;
create trigger stores_personel_bilet after insert or update of owner_id on public.stores
  for each row execute function public.trg_personel_bilet_kapat();
drop trigger if exists admins_personel_bilet on public.platform_admins;
create trigger admins_personel_bilet after insert on public.platform_admins
  for each row execute function public.trg_personel_bilet_kapat();

-- Eski oturum ve kod kayıtlarını temizleme (günlük çalıştırılabilir; otomasyon zamanlayıcısına bağlanabilir)
create or replace function public.bilet_temizle() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from public.login_codes where created_at < now() - interval '2 days';
  delete from public.store_sessions where coalesce(revoked_at, expires_at) < now() - interval '200 days';
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.bilet_temizle() from public, anon, authenticated;
grant execute on function public.bilet_temizle() to service_role;
