-- e-Dükkanım · v48 · 01_temel.sql — müşteri verisi için ortak temel (paket v3 faz1'den, bilet modeline uyarlanmış)
-- İki kez çalıştırılabilir; veri silmez. Sıra: 01_temel.sql → 02_bilet.sql → 03_rls.sql
-- ---------- 0) Güvenlik ayarları (platform tablosundan AYRI: süper yönetici paneli bu tabloyu yazmaz) ----------
create table if not exists public.edk_settings (
  key        text primary key check (key in ('kvkk_strict')),
  value      text not null,
  updated_at timestamptz not null default now()
);
alter table public.edk_settings enable row level security;
revoke all on public.edk_settings from anon, authenticated;
insert into public.edk_settings (key, value) values ('kvkk_strict', 'false')
  on conflict (key) do nothing;
alter table public.edk_settings drop constraint if exists edk_settings_value_chk;
alter table public.edk_settings add constraint edk_settings_value_chk check (key = 'kvkk_strict' and value in ('true', 'false'));

create or replace function public.edk_setting(p_key text) returns text
language sql stable security definer set search_path = public as $$
  select value from public.edk_settings where key = p_key;
$$;
revoke all on function public.edk_setting(text) from public, anon, authenticated;

-- ---------- 1) Yardımcılar ----------
create or replace function public.try_uuid(p text) returns uuid
language plpgsql immutable as $$
begin
  return p::uuid;
exception when others then
  return null;
end $$;

-- ---------- 2) TCKN / VKN doğrulama ----------
create or replace function public.idno_valid(p text) returns boolean
language plpgsql immutable as $$
declare d int[]; s int := 0; t int; i int;
begin
  if p is null or p !~ '^\d{10,11}$' then return false; end if;
  d := array(select substr(p, g, 1)::int from generate_series(1, length(p)) g);
  if length(p) = 11 then
    if d[1] = 0 then return false; end if;
    return d[10] = ((((d[1]+d[3]+d[5]+d[7]+d[9]) * 7 - (d[2]+d[4]+d[6]+d[8])) % 10) + 10) % 10
       and d[11] = (d[1]+d[2]+d[3]+d[4]+d[5]+d[6]+d[7]+d[8]+d[9]+d[10]) % 10;
  end if;
  for i in 1..9 loop
    t := (d[i] + (10 - i)) % 10;
    if t <> 0 then
      t := (t * (2 ^ (10 - i))::int) % 9;
      if t = 0 then t := 9; end if;
    end if;
    s := s + t;
  end loop;
  return d[10] = (10 - s % 10) % 10;
end $$;

-- Yalnızca DEĞİŞEN numara denetlenir: eski kayıtlardaki numaralar profil kaydını engellemez
create or replace function public.customers_sync() returns trigger
language plpgsql as $$
begin
  new.idno := nullif(regexp_replace(coalesce(new.data->>'idno',''), '\D', '', 'g'), '');
  if new.idno is not null and (tg_op = 'INSERT' or new.idno is distinct from old.idno)
     and not public.idno_valid(new.idno) then
    raise exception 'Geçersiz T.C. Kimlik No / VKN.';
  end if;
  return new;
end $$;

-- ---------- 3) Üyelik ve onay sütunları ----------
-- consent_state varsayılanı 'yeniden_onay': mevcut satırlar eklendiği anda "onaylı" görünmez.
alter table public.customers
  add column if not exists kvkk_at       timestamptz,
  add column if not exists kvkk_version  text,
  add column if not exists joined_via    text,
  add column if not exists consent_state text not null default 'yeniden_onay',
  add column if not exists eski_sinif    text;
alter table public.customers drop constraint if exists customers_consent_state_chk;
alter table public.customers add constraint customers_consent_state_chk check (consent_state in ('gecerli', 'yeniden_onay'));
alter table public.customers drop constraint if exists customers_eski_sinif_chk;
alter table public.customers add constraint customers_eski_sinif_chk check (eski_sinif is null or eski_sinif in ('ilk_kayit', 'sonraki_kayit'));

-- İleti izinleri: beyan (kayıtlı tercih) ile etkin izin (granted) ayrılır.
--   dogrulama = 'dogrulandi' : yeni akışta müşterinin kendi açık seçimi
--               'askida'     : eski kayıt; tercih saklı, kanıt yok → gönderim yapılmaz, ret de sayılmaz
--               'beyan_yok'  : tercih alınmamış (ör. eski ön yüzün otomatik açtığı üyelik)
--   granted (gönderimde kullanılan) = dogrulama 'dogrulandi' ve beyan true
alter table public.marketing_consents
  add column if not exists beyan     boolean,
  add column if not exists dogrulama text;
alter table public.marketing_consents drop constraint if exists marketing_consents_dogrulama_chk;
alter table public.marketing_consents add constraint marketing_consents_dogrulama_chk check (dogrulama is null or dogrulama in ('dogrulandi', 'askida', 'beyan_yok'));

-- Onay kanıt kaydı (yalnızca ekleme)
create table if not exists public.consent_log (
  id          bigserial primary key,
  store_id    uuid not null references public.stores(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  user_id     uuid,
  kind        text not null check (kind in ('uyelik', 'ileti')),
  kvkk_version text,
  channel     text,
  value       boolean,
  source      text,
  origin      text,
  at          timestamptz not null default now()
);
create index if not exists consent_log_store_idx on public.consent_log(store_id, at desc);
alter table public.consent_log enable row level security;
revoke all on public.consent_log from anon, authenticated;
drop policy if exists clog_read on public.consent_log;
create policy clog_read on public.consent_log for select using (public.owns_store(store_id) or public.is_admin());
grant select on public.consent_log to authenticated;

create or replace function public.req_origin() returns text
language sql stable as $$
  select left(coalesce(nullif(coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json->>'origin', ''),
                       nullif(coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json->>'x-edk-origin', '')), 200);
$$;

create or replace function public.mc_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare st text; fl text := coalesce(current_setting('edk.mc', true), '');
begin
  if fl = 'geri' then return new; end if;                -- geri_veri.sql: değerler olduğu gibi yazılır
  if fl <> 'migr' then
    select consent_state into st from public.customers where id = new.customer_id;
    if new.source in ('hesabim', 'onay_yenileme') or (new.source = 'kayit_formu' and st = 'gecerli') then
      new.dogrulama := 'dogrulandi'; new.beyan := new.granted;
      insert into public.consent_log (store_id, customer_id, user_id, kind, channel, value, source, origin)
      select new.store_id, new.customer_id, c.user_id, 'ileti', new.channel, new.granted, new.source, public.req_origin()
        from public.customers c where c.id = new.customer_id;
    elsif tg_op = 'UPDATE' and old.dogrulama is null then
      return new;                                          -- henüz sınıflandırılmamış eski kayıt: eski davranış (faz1_veri öncesi)
    elsif tg_op = 'UPDATE' then
      new.dogrulama := old.dogrulama; new.beyan := old.beyan;
    else
      new.dogrulama := 'beyan_yok'; new.beyan := null;
    end if;
  end if;
  new.granted := coalesce(new.dogrulama = 'dogrulandi' and coalesce(new.beyan, false), false);
  return new;
end $$;
drop trigger if exists mc_guard on public.marketing_consents;
create trigger mc_guard before insert or update on public.marketing_consents
  for each row execute function public.mc_guard();

-- ---------- 4) Yayımlanmış yasal metin sürümleri ----------
create table if not exists public.store_legal_versions (
  store_id     uuid not null references public.stores(id) on delete cascade,
  doc          text not null check (doc in ('kvkk','mesafeli','gizlilik','iade','cerez')),
  version      text not null,
  body         text not null check (length(body) between 200 and 200000),
  published_at timestamptz not null default clock_timestamp(),
  published_by uuid,
  primary key (store_id, doc, version)
);
create index if not exists store_legal_versions_cur_idx on public.store_legal_versions(store_id, doc, published_at desc);
alter table public.store_legal_versions enable row level security;
revoke all on public.store_legal_versions from anon, authenticated;
drop policy if exists slv_owner_read on public.store_legal_versions;
create policy slv_owner_read on public.store_legal_versions for select
  using (public.owns_store(store_id) or public.is_admin());
grant select on public.store_legal_versions to authenticated;

-- Sürüm = 'k' + md5(metin). Ön yüzdeki md5_47 aynı sonucu üretir (UTF-8).
create or replace function public.publish_legal(p_store uuid, p_doc text, p_body text)
returns text language plpgsql security definer set search_path = public as $$
declare v text := 'k' || md5(coalesce(p_body, ''));
begin
  if not public.owns_store(p_store) and not public.is_admin() then raise exception 'Yetkiniz yok.'; end if;
  insert into public.store_legal_versions (store_id, doc, version, body, published_by)
  values (p_store, p_doc, v, p_body, auth.uid())
  on conflict (store_id, doc, version) do update set published_at = clock_timestamp(), published_by = excluded.published_by;
  return v;
end $$;

create or replace function public.store_legal_version(p_store uuid, p_doc text)
returns text language sql stable security definer set search_path = public as $$
  select version from public.store_legal_versions where store_id = p_store and doc = p_doc
   order by published_at desc limit 1;
$$;
revoke all on function public.publish_legal(uuid, text, text), public.store_legal_version(uuid, text) from public, anon;
grant execute on function public.publish_legal(uuid, text, text) to authenticated;
grant execute on function public.store_legal_version(uuid, text) to anon, authenticated;

-- ---------- 8) TCKN ile e-posta sorgusu yalnızca sunucuda ----------
revoke execute on function public.customer_email_by_idno(uuid, text) from public, anon, authenticated;
grant  execute on function public.customer_email_by_idno(uuid, text) to service_role;

-- ---------- 9) Eşzamanlı isteklere dayanıklı deneme sınırı ----------
create table if not exists public.login_attempts (
  key text not null,
  at  timestamptz not null default now()
);
create index if not exists login_attempts_key_idx on public.login_attempts(key, at);
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;

create or replace function public.login_attempt_hit(p_keys text[], p_limits int[], p_window_sec int)
returns boolean language plpgsql security definer set search_path = public as $$
declare i int; n int; ks text[];
begin
  if array_length(p_keys, 1) is distinct from array_length(p_limits, 1) then raise exception 'parametre'; end if;
  select array_agg(k order by k) into ks from unnest(p_keys) k;
  for i in 1..array_length(ks, 1) loop
    perform pg_advisory_xact_lock(hashtextextended(ks[i], 0));
  end loop;
  for i in 1..array_length(p_keys, 1) loop
    select count(*) into n from public.login_attempts
     where key = p_keys[i] and at > now() - make_interval(secs => p_window_sec);
    if n >= p_limits[i] then return false; end if;
  end loop;
  insert into public.login_attempts (key) select unnest(p_keys);
  delete from public.login_attempts where at < now() - interval '1 day';
  return true;
end $$;
revoke all on function public.login_attempt_hit(text[], int[], int) from public, anon, authenticated;
grant execute on function public.login_attempt_hit(text[], int[], int) to service_role;

-- ---------- 11) Mağaza sahibi: müşteri onay durumları (Müşteriler sekmesi rozeti) ----------
create or replace function public.store_consent_states(p_store uuid)
returns table(customer_id uuid, consent_state text, kvkk_at timestamptz, email_ok boolean, sms_ok boolean, iys_dogrulama text)
language sql stable security definer set search_path = public as $$
  select c.id, c.consent_state, c.kvkk_at,
         coalesce((select granted from public.marketing_consents m where m.customer_id = c.id and m.channel = 'email'), false),
         coalesce((select granted from public.marketing_consents m where m.customer_id = c.id and m.channel = 'sms'), false),
         (select dogrulama from public.marketing_consents m where m.customer_id = c.id and m.channel = 'email')
    from public.customers c
   where c.store_id = p_store and (public.owns_store(p_store) or public.is_admin());
$$;
revoke all on function public.store_consent_states(uuid) from public, anon;
grant execute on function public.store_consent_states(uuid) to authenticated;

-- ---------- 12) Mağaza sahibi e-postası numaradan yalnızca sunucuda (sahip-giris Edge Function) ----------
revoke execute on function public.owner_email_by_taxid(text) from public, anon, authenticated;
grant  execute on function public.owner_email_by_taxid(text) to service_role;
