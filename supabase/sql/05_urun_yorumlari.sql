-- e-Dükkanım · ürün yorumları (yalnızca teslim edilmiş siparişi olan müşteriler)
-- ÇALIŞTIRMA: Supabase SQL Editor'da, bir kez. Bu dosya otomatik uygulanmaz.
--
-- Kural: sipariş durumu 'teslim' olmalı ve ürün (pid) siparişin items dizisinde bulunmalı.
-- Sipariş alanları (orders.status sütunu, orders.data->'items'[].pid) canlı veriden doğrulandı.

-- ---------- tablo ----------
create table if not exists public.product_reviews (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid        not null,
  product_id  text        not null,
  customer_user uuid      not null,
  order_id    uuid        not null,
  rating      smallint    not null check (rating between 1 and 5),
  body        text        check (body is null or char_length(body) <= 1000),
  photo_path  text,
  status      text        not null default 'yayinda' check (status in ('yayinda','gizli')),
  created_at  timestamptz not null default now(),
  unique (order_id, product_id, customer_user)
);
create index if not exists product_reviews_store_product_idx on public.product_reviews (store_id, product_id) where status = 'yayinda';

-- Doğrudan erişim yok: yalnızca aşağıdaki güvenli fonksiyonlar okur/yazar.
alter table public.product_reviews enable row level security;
revoke all on public.product_reviews from anon, authenticated;

-- ---------- fotoğraf deposu (herkese açık okuma; yazma yalnızca sunucu/Edge Function) ----------
insert into storage.buckets (id, name, public) values ('yorumlar', 'yorumlar', true)
on conflict (id) do update set public = true;

-- ---------- uygunluk kuralı ----------
-- Sipariş teslim edilmiş olmalı ve ürün (items[].pid) bu siparişte bulunmalı.
-- Sipariş sahipliği musteri_yorum_ekle içinde ayrıca denetlenir.
create or replace function public._yorum_uygun(p_order public.orders, p_product text)
returns boolean language sql stable as $$
  select p_order.status = 'teslim'
     and exists (
       select 1
       from jsonb_array_elements(coalesce(p_order.data -> 'items', '[]'::jsonb)) as it
       where it ->> 'pid' = p_product
     );
$$;

-- ---------- müşteri yorum ekler ----------
create or replace function public.musteri_yorum_ekle(
  p_ticket text, p_order uuid, p_product text, p_rating int, p_body text, p_photo text
) returns jsonb
language plpgsql security definer set search_path = public, storage as $$
declare
  s public.store_sessions;
  o public.orders;
  b  text := nullif(btrim(coalesce(p_body, '')), '');
  ph text := nullif(btrim(coalesce(p_photo, '')), '');
begin
  s := public._bilet(p_ticket);

  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Puan 1 ile 5 arasında olmalıdır.';
  end if;
  if b is not null and char_length(b) > 1000 then
    raise exception 'Yorum en fazla 1000 karakter olabilir.';
  end if;
  if p_product is null or char_length(p_product) < 1 or char_length(p_product) > 80 then
    raise exception 'Geçersiz ürün.';
  end if;
  -- Fotoğraf yolu yalnızca bu siparişin klasöründe olabilir: <sipariş>/<ürün>/<dosya>.
  if ph is not null and not (
       starts_with(ph, p_order::text || '/')
       and ph ~ '^[0-9a-fA-F-]{36}/[A-Za-z0-9_-]{1,80}/[0-9a-fA-F-]{36}\.(jpg|png|webp)$') then
    raise exception 'Geçersiz fotoğraf yolu.';
  end if;

  select * into o from public.orders
   where id = p_order and store_id = s.store_id and customer_user = s.user_id;
  if not found then
    raise exception 'Bu sipariş hesabınıza ait değil.';
  end if;
  if not public._yorum_uygun(o, p_product) then
    raise exception 'Bu ürün için yorum yazma koşulları sağlanmıyor.';
  end if;
  if exists (select 1 from public.product_reviews
             where order_id = p_order and product_id = p_product and customer_user = s.user_id) then
    raise exception 'Bu ürün için bu siparişte zaten yorum yazdınız.';
  end if;

  insert into public.product_reviews (store_id, product_id, customer_user, order_id, rating, body, photo_path)
  values (s.store_id, p_product, s.user_id, p_order, p_rating, b, ph);

  return jsonb_build_object('ok', true);
end $$;

-- ---------- vitrin: ürünlerin ortalama puanı (herkese açık, kişisel veri yok) ----------
create or replace function public.urun_puanlari(p_store uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(x.product_id, jsonb_build_object('avg', x.avg, 'n', x.n)), '{}'::jsonb)
  from (
    select product_id, round(avg(rating)::numeric, 1) as avg, count(*)::int as n
    from public.product_reviews
    where store_id = p_store and status = 'yayinda'
    group by product_id
  ) x;
$$;

-- ---------- mağaza vitrini: ürünün onaylı yorumları (ad kısaltılır, sipariş no verilmez) ----------
create or replace function public._kisa_ad(p_ad text)
returns text language sql immutable as $$
  select case
    when nullif(btrim(coalesce(p_ad,'')),'') is null then 'Müşteri'
    when position(' ' in btrim(p_ad)) = 0 then btrim(p_ad)
    else split_part(btrim(p_ad),' ',1) || ' ' || left(split_part(btrim(p_ad),' ',2),1) || '.'
  end;
$$;

create or replace function public.urun_yorumlari(p_store uuid, p_product text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'rating', r.rating, 'body', r.body, 'photo', r.photo_path,
      'at', r.created_at, 'name', public._kisa_ad(o.data->'customer'->>'name'))
    order by r.created_at desc), '[]'::jsonb)
  from public.product_reviews r
  left join public.orders o on o.id = r.order_id
  where r.store_id = p_store and r.product_id = p_product and r.status = 'yayinda';
$$;

-- ---------- müşterinin kendi yorumları (sipariş ekranında "Değerlendirdiniz" durumu için) ----------
create or replace function public.musteri_yorumlari(p_ticket text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s public.store_sessions;
begin
  s := public._bilet(p_ticket);
  return coalesce((
    select jsonb_agg(jsonb_build_object('order_id', r.order_id, 'product_id', r.product_id, 'rating', r.rating)
                     order by r.created_at desc)
    from public.product_reviews r
    where r.store_id = s.store_id and r.customer_user = s.user_id
  ), '[]'::jsonb);
end $$;

-- ---------- yetkiler ----------
revoke all on function public.musteri_yorumlari(text) from public;
grant execute on function public.musteri_yorumlari(text) to anon, authenticated;
revoke all on function public.musteri_yorum_ekle(text, uuid, text, int, text, text) from public;
grant execute on function public.musteri_yorum_ekle(text, uuid, text, int, text, text) to anon, authenticated;
revoke all on function public.urun_puanlari(uuid) from public;
grant execute on function public.urun_puanlari(uuid) to anon, authenticated;
revoke all on function public._yorum_uygun(public.orders, text) from public, anon, authenticated;
revoke all on function public.urun_yorumlari(uuid, text) from public;
grant execute on function public.urun_yorumlari(uuid, text) to anon, authenticated;
