-- e-Dükkanım · 04_iletisim.sql — mağaza iletişim formu mesajları
-- Müşterinin mağaza "İletişim" sayfasından gönderdiği mesaj:
--   1) store_messages tablosuna kaydedilir → satıcı panelinde "Mesajlar" sekmesinde görünür,
--   2) satıcının e-postasına gönderilmek üzere automation_outbox kuyruğuna eklenir
--      (gönderimi mevcut "otomasyon" Edge Function'ı yapar; yanıtla denince müşteriye gider).
-- Müşteri tabloya doğrudan yazamaz; yalnızca send_store_message() fonksiyonu yazar (oran sınırlı).
-- Satıcı yalnızca kendi mağazasının mesajlarını görür, okundu yapar ve silebilir.
-- İki kez çalıştırılabilir. ÖNCE YEREL/DENEME ORTAMINDA ÇALIŞTIRIN; canlıya yalnızca onaydan sonra.

create table if not exists public.store_messages (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references public.stores(id) on delete cascade,
  name        text not null,
  email       text not null,
  phone       text,
  subject     text,
  body        text not null,
  status      text not null default 'yeni' check (status in ('yeni', 'okundu', 'yanitlandi', 'arsiv')),
  src_hash    text,
  created_at  timestamptz not null default now(),
  read_at     timestamptz
);
create index if not exists store_messages_store_idx on public.store_messages (store_id, created_at desc);
create index if not exists store_messages_rate_idx on public.store_messages (src_hash, created_at desc);

alter table public.store_messages enable row level security;
revoke all on public.store_messages from anon;
revoke insert on public.store_messages from authenticated;
grant select, update, delete on public.store_messages to authenticated;

drop policy if exists smsg_read on public.store_messages;
create policy smsg_read on public.store_messages for select using (public.owns_store(store_id) or public.is_admin());
drop policy if exists smsg_upd on public.store_messages;
create policy smsg_upd on public.store_messages for update using (public.owns_store(store_id)) with check (public.owns_store(store_id));
drop policy if exists smsg_del on public.store_messages;
create policy smsg_del on public.store_messages for delete using (public.owns_store(store_id));
drop policy if exists smsg_staff_r on public.store_messages;
create policy smsg_staff_r on public.store_messages as restrictive for all
  using (public.owns_store(store_id) or public.is_admin()) with check (public.owns_store(store_id) or public.is_admin());

-- Bildirim e-postası otomasyon kuralına bağlı olmadığı için iş kaydı (job) olmadan kuyruğa girebilmeli
alter table public.automation_outbox alter column job_id drop not null;

create or replace function public.send_store_message(p_store uuid, p_name text, p_email text, p_phone text, p_subject text, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s public.stores;
  nm text := left(btrim(coalesce(p_name, '')), 80);
  em text := lower(left(btrim(coalesce(p_email, '')), 160));
  ph text := left(regexp_replace(coalesce(p_phone, ''), '[^0-9+ ()-]', '', 'g'), 25);
  sj text := left(btrim(coalesce(p_subject, '')), 80);
  bd text := left(btrim(coalesce(p_body, '')), 3000);
  ip text := '';
  src text;
  rcpt text;
  title text;
  mid uuid;
begin
  if length(nm) < 3 then raise exception 'Adınızı ve soyadınızı yazın.'; end if;
  if em !~ '^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$' then raise exception 'Geçerli bir e-posta adresi yazın.'; end if;
  if length(bd) < 10 then raise exception 'Mesajınız en az 10 karakter olmalı.'; end if;

  select * into s from public.stores where id = p_store;
  if s.id is null or s.status = 'suspended' then raise exception 'Mağaza bulunamadı.'; end if;

  -- kötüye kullanım sınırı: aynı kaynak (IP + e-posta) saatte 5, mağaza başına saatte 60 mesaj
  begin ip := coalesce(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), ''); exception when others then ip := ''; end;
  src := md5(btrim(ip) || '|' || em);
  if (select count(*) from public.store_messages where src_hash = src and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Çok fazla mesaj gönderildi. Lütfen daha sonra tekrar deneyin.';
  end if;
  if (select count(*) from public.store_messages where store_id = s.id and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Mağaza şu an çok fazla mesaj alıyor. Lütfen daha sonra tekrar deneyin.';
  end if;

  insert into public.store_messages (store_id, name, email, phone, subject, body, src_hash)
  values (s.id, nm, em, nullif(ph, ''), nullif(sj, ''), bd, src) returning id into mid;

  -- satıcıya e-posta: şirket e-postası, yoksa hesap e-postası
  rcpt := nullif(btrim(coalesce(s.pub->'company'->>'email', '')), '');
  if rcpt is null or rcpt !~ '^[^@\s<>"]+@[^@\s<>"]+\.[A-Za-z]{2,}$' then select u.email into rcpt from auth.users u where u.id = s.owner_id; end if;
  title := coalesce(nullif(s.pub->'theme'->>'logoText', ''), nullif(s.pub->'company'->>'title', ''), s.slug);
  if rcpt is not null then
    insert into public.automation_outbox (job_id, store_id, channel, recipient, subject, body, meta)
    values (null, s.id, 'email', rcpt,
      left('Yeni iletişim mesajı' || coalesce(' · ' || nullif(sj, ''), '') || ' · ' || title, 150),
      'Mağazanızın iletişim formundan yeni bir mesaj var.' || E'\n\n'
        || 'Gönderen: ' || nm || E'\n' || 'E-posta: ' || em || coalesce(E'\nTelefon: ' || nullif(ph, ''), '')
        || coalesce(E'\nKonu: ' || nullif(sj, ''), '') || E'\n\n' || bd || E'\n\n'
        || 'Bu e-postayı yanıtladığınızda yanıtınız doğrudan müşteriye gider. Mesaj, yönetim panelinizdeki "Mesajlar" bölümünde de kayıtlıdır.',
      jsonb_build_object('store', title, 'owner', true, 'reply_to', em, 'kind', 'contact', 'message_id', mid));
  end if;

  return jsonb_build_object('ok', true, 'id', mid);
end $$;

revoke all on function public.send_store_message(uuid, text, text, text, text, text) from public;
grant execute on function public.send_store_message(uuid, text, text, text, text, text) to anon, authenticated;
