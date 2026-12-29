-- e-Dükkanım v48 · CANLI ÖN KONTROL — SALT OKUNUR (hiçbir şeyi değiştirmez)
-- Supabase › SQL Editor'de çalıştırın. Sonuç tablosunda "DUR" satırı varsa 01/02/03 UYGULANMAZ;
-- tabloyu (CSV veya ekran görüntüsü) bana gönderin, canlı şemaya uygun düzeltilmiş migration hazırlayayım.
-- "İNCELE" = canlı, depodaki şemadan farklı; bana gönderin. "BİLGİ" = yalnızca kayıt için (ör. veri sayıları).
begin transaction read only;

with
-- 1) v48'in kullandığı tablolar ve sütunlar canlıda var mı?
gerek_sutun(t, c) as (values
  ('public.stores','id'),('public.stores','slug'),('public.stores','owner_id'),('public.stores','custom_domain'),('public.stores','pub'),('public.stores','status'),
  ('public.customers','id'),('public.customers','store_id'),('public.customers','user_id'),('public.customers','idno'),('public.customers','data'),('public.customers','created_at'),
  ('public.orders','id'),('public.orders','store_id'),('public.orders','customer_user'),('public.orders','data'),('public.orders','status'),('public.orders','created_at'),
  ('public.loyalty_ledger','store_id'),('public.loyalty_ledger','customer_user'),('public.loyalty_ledger','order_id'),('public.loyalty_ledger','order_no'),('public.loyalty_ledger','kind'),('public.loyalty_ledger','points'),('public.loyalty_ledger','at'),
  ('public.marketing_consents','store_id'),('public.marketing_consents','customer_id'),('public.marketing_consents','channel'),('public.marketing_consents','granted'),('public.marketing_consents','source'),('public.marketing_consents','at'),
  ('public.platform_admins','user_id'),('public.platform','id'),('public.platform','data'),
  ('auth.users','id'),('auth.users','email'),('auth.users','email_confirmed_at'),('auth.users','raw_user_meta_data'),
  ('storage.objects','bucket_id'),('storage.objects','name')),
k1 as (select 1 s, 'Sütun ' || t || '.' || c as kontrol,
         case when exists (select 1 from information_schema.columns where table_schema = split_part(t,'.',1) and table_name = split_part(t,'.',2) and column_name = c) then 'TAMAM' else 'DUR' end as durum,
         '' as ayrinti from gerek_sutun),
-- 2) v48'in çağırdığı mevcut fonksiyonlar (imza aynı olmalı) + gövde özeti depodaki şemayla aynı mı?
gerek_fn(n, a, h, kural) as (values
  ('owns_store','sid uuid','04ecc73df3bca95efbf15b75cc54daf1','incele'),
  ('is_admin','','609e6ca14853c324a4b58b30cb38cf25','incele'),
  ('store_open','sid uuid','5ebc050fa037bb9000609c2fff70b9a8','incele'),
  ('place_order','p_store uuid, p_items jsonb, p_info jsonb','a04ff862dea38ef708a14989d2ab349a','incele'),
  ('customer_cancel_order','p_id uuid','0ee7a939b9275d43c9643a125716adef','incele'),
  ('set_marketing_consent','p_store uuid, p_email boolean, p_sms boolean','68cd89985aedb603414f4a00a38d320f','incele'),
  ('customer_email_by_idno','p_store uuid, p_idno text','b1b334f8d3d7dd2f252e840b7fc9f8d7','incele'),
  ('owner_email_by_taxid','p_tax text','4ded322fad4a5c97efc9c65d60d267ef','incele'),
  ('customers_sync','','213afdf11e9c8af2fe13c9ed5195ed38','dur')),   -- 01_temel bu fonksiyonun ÜZERİNE yazar
k2 as (select 2, 'Fonksiyon ' || n || '(' || a || ')',
         case when p.oid is null then 'DUR'
              when md5(p.prosrc) = h then 'TAMAM'
              when kural = 'dur' then 'DUR' else 'İNCELE' end,
         case when p.oid is null then 'canlıda yok' when md5(p.prosrc) = h then '' else 'gövde depodaki sürümden farklı (özet ' || md5(p.prosrc) || ')' end
       from gerek_fn left join pg_proc p on p.pronamespace = 'public'::regnamespace and p.proname = n and pg_get_function_identity_arguments(p.oid) = a),
-- 3) v48'in YENİ oluşturacağı adlar canlıda zaten var mı? (varsa üzerine yazılır → DUR; önceki yarım deneme ise bana bildirin)
yeni_ad(n, tur) as (values
  ('store_sessions','tablo'),('login_codes','tablo'),('consent_log','tablo'),('store_legal_versions','tablo'),('login_attempts','tablo'),('edk_settings','tablo'),
  ('_bilet','fn'),('_hash','fn'),('_kimlik_ayarla','fn'),('_kimlik_geri','fn'),('_personel','fn'),('_uyelik_kur','fn'),('bilet_temizle','fn'),('edk_setting','fn'),
  ('idno_valid','fn'),('login_attempt_hit','fn'),('mc_guard','fn'),('publish_legal','fn'),('req_origin','fn'),('store_consent_states','fn'),('store_legal_version','fn'),
  ('trg_personel_bilet_kapat','fn'),('try_uuid','fn')),
k3 as (select 3, 'Yeni ad boş mu: ' || n,
         case when (tur = 'tablo' and to_regclass('public.' || n) is not null)
                or (tur = 'fn' and exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = n)) then 'DUR' else 'TAMAM' end,
         '' from yeni_ad
       union all
       select 3, 'Yeni ad boş mu: musteri_* / srv_* fonksiyonları',
         case when count(*) = 0 then 'TAMAM' else 'DUR' end, coalesce(string_agg(proname, ', '), '')
         from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'musteri\_%' or proname like 'srv\_%')
       union all
       select 3, 'Yeni sütun adları boş mu (customers / marketing_consents)',
         case when count(*) = 0 then 'TAMAM' else 'DUR' end, coalesce(string_agg(table_name || '.' || column_name, ', '), '')
         from information_schema.columns where table_schema = 'public'
          and ((table_name = 'customers' and column_name in ('kvkk_at','kvkk_version','joined_via','consent_state','eski_sinif'))
            or (table_name = 'marketing_consents' and column_name in ('beyan','dogrulama')))
       union all
       select 3, 'Tetikleyici adları boş mu (mc_guard, stores_personel_bilet, admins_personel_bilet)',
         case when count(*) = 0 then 'TAMAM' else 'DUR' end, coalesce(string_agg(tgname, ', '), '')
         from pg_trigger where not tgisinternal and tgname in ('mc_guard','stores_personel_bilet','admins_personel_bilet')),
-- 4) KRİTİK: güvenlik tanımlı (SECURITY DEFINER) fonksiyonların sahibi satır güvenliğini aşabiliyor mu?
--    03_rls "kısıtlayıcı" kurallar ekler; sahibi aşamıyorsa place_order vb. müşteri siparişini yazamaz.
k4 as (select 4, 'Fonksiyon sahibi RLS''yi aşabiliyor mu: ' || p.proname,
         case when r.rolbypassrls or r.rolsuper or r.rolname = c.relowner::regrole::text then 'TAMAM' else 'DUR' end,
         'sahip=' || r.rolname || ' bypassrls=' || r.rolbypassrls || ' tablo sahibi=' || c.relowner::regrole::text
       from pg_proc p join pg_roles r on r.oid = p.proowner, pg_class c
       where p.pronamespace = 'public'::regnamespace and p.proname in ('place_order','customer_cancel_order','create_store')
         and c.oid = 'public.orders'::regclass
       union all
       select 4, 'Tablo FORCE RLS kapalı mı: ' || c.relname, case when c.relforcerowsecurity then 'DUR' else 'TAMAM' end, ''
         from pg_class c where c.oid in ('public.customers'::regclass,'public.orders'::regclass,'public.loyalty_ledger'::regclass,'public.marketing_consents'::regclass)
       union all
       select 4, 'SQL Editor rolü (sizin oturumunuz) ve sürüm', 'BİLGİ', current_user || ' · ' || version()),
-- 5) 03_rls'nin değiştireceği politikaların canlıdaki hali (karşılaştırma için) + bu tablolardaki DİĞER tüm politikalar
k5 as (select 5, 'Politika ' || schemaname || '.' || tablename || ' · ' || policyname || ' (' || permissive || ' ' || cmd || ')',
         case when policyname in ('cust_self_sel','cust_self_ins','cust_self_upd','orders_read','orders_owner_up','loy_read','mc_read','inv_owner_all','inv_customer_read',
                                  'blog_admin_delete','blog_admin_update','blog_admin_write','media_owner_delete','media_owner_update','media_owner_write') then 'BİLGİ' else 'İNCELE' end,
         'roller=' || array_to_string(roles, ',') || ' · using=' || coalesce(qual, '-') || ' · check=' || coalesce(with_check, '-')
       from pg_policies
       where (schemaname = 'public' and tablename in ('customers','orders','loyalty_ledger','marketing_consents'))
          or (schemaname = 'storage' and tablename = 'objects')),
-- 6) Veri sayıları — kurulumdan ÖNCE ve SONRA karşılaştırılır (hiçbiri azalmamalı)
k6 as (select 6, 'Sayı: mağaza', 'BİLGİ', (select count(*)::text from public.stores)
       union all select 6, 'Sayı: ürün', 'BİLGİ', (select count(*)::text from public.products)
       union all select 6, 'Sayı: sipariş', 'BİLGİ', (select count(*)::text from public.orders)
       union all select 6, 'Sayı: müşteri (mağaza üyeliği)', 'BİLGİ', (select count(*)::text from public.customers)
       union all select 6, 'Sayı: ileti izni', 'BİLGİ', (select count(*)::text from public.marketing_consents)
       union all select 6, 'Sayı: ileti izni (granted=true)', 'BİLGİ', (select count(*)::text from public.marketing_consents where granted)
       union all select 6, 'Sayı: puan hareketi', 'BİLGİ', (select count(*)::text from public.loyalty_ledger)
       union all select 6, 'Sayı: kullanıcı (auth)', 'BİLGİ', (select count(*)::text from auth.users)
       union all select 6, 'Sayı: e-postası doğrulanmamış kullanıcı', 'BİLGİ', (select count(*)::text from auth.users where email_confirmed_at is null)
       union all select 6, 'Sayı: fatura dosyası', 'BİLGİ', (select count(*)::text from storage.objects where bucket_id = 'invoices')
       union all select 6, 'Platform alan adı (doğrulama bağlantıları için)', 'BİLGİ', coalesce((select data->>'domain' from public.platform where id = 1), '(boş → e-dukkanim.com kullanılır)')
       union all select 6, 'Özel alan adı olan mağaza', 'BİLGİ', (select count(*)::text from public.stores where coalesce(custom_domain, '') <> ''))
select kontrol, durum, ayrinti from (
  select * from k1 union all select * from k2 union all select * from k3 union all select * from k4 union all select * from k5 union all select * from k6
) x
order by case durum when 'DUR' then 0 when 'İNCELE' then 1 when 'TAMAM' then 2 else 3 end, s, kontrol;

rollback;
