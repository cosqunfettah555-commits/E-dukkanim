-- e-Dükkanım v48 · CANLI SONRA KONTROL — SALT OKUNUR
-- 02'den sonra ve 03'ten sonra çalıştırın. "aşama" sütunu: 01-02 = 02 sonrası beklenen, 03 = yalnızca 03 sonrası beklenen.
-- "Sayı" satırlarını 00_on_kontrol çıktısıyla karşılaştırın: hiçbiri AZALMAMALI.
begin transaction read only;

with
fn(n, anon_calistirir) as (values
  ('musteri_ben', true), ('musteri_siparisler', true), ('musteri_profil_guncelle', true), ('musteri_siparis_ver', true),
  ('musteri_siparis_iptal', true), ('musteri_puan', true), ('musteri_uyelik_onay', true), ('musteri_ileti_tercihi', true),
  ('musteri_fatura_yolu', true), ('musteri_cikis', true),
  ('srv_kullanici', false), ('srv_personel', false), ('srv_magaza', false), ('srv_bilet_kaydet', false), ('srv_bilet', false),
  ('srv_bilet_iptal', false), ('srv_kod_olustur', false), ('srv_kod_kullan', false), ('srv_uyelik_kur', false), ('srv_deneme_sil', false),
  ('owner_email_by_taxid', false), ('customer_email_by_idno', false),
  ('place_order', true), ('get_storefront', true)),
a as (
  select '01-02' asama, 'Fonksiyon var: ' || n kontrol,
         case when exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = n) then 'TAMAM'
              when to_regclass('public.store_sessions') is null then 'HENÜZ YOK (02 öncesi normal)' else 'HATA' end durum, '' ayrinti
    from fn
  union all
  select '01-02', 'Herkese açık anahtar (anon) çalıştırabilir mi: ' || n || ' → beklenen ' || case when anon_calistirir then 'evet' else 'hayır' end,
         case when bool_or(has_function_privilege('anon', p.oid, 'execute')) = anon_calistirir then 'TAMAM' else 'HATA' end, ''
    from fn join pg_proc p on p.pronamespace = 'public'::regnamespace and p.proname = n group by n, anon_calistirir
  union all
  select '01-02', 'Tablo ' || t || ': anon/authenticated doğrudan okuyamaz',
         case when to_regclass(t) is null then 'HENÜZ YOK (02 öncesi normal)'
              when has_table_privilege('anon', t, 'select') or has_table_privilege('authenticated', t, 'select') then 'HATA' else 'TAMAM' end, ''
    from unnest(array['public.store_sessions','public.login_codes','public.login_attempts']) t
  union all
  select '01-02', 'Tetikleyici var: ' || x, case when exists (select 1 from pg_trigger where tgname = x and not tgisinternal) then 'TAMAM'
              when x <> 'mc_guard' and to_regclass('public.store_sessions') is null then 'HENÜZ YOK (02 öncesi normal)' else 'HATA' end, ''
    from unnest(array['mc_guard','stores_personel_bilet','admins_personel_bilet']) x
  union all
  -- 03 sonrası
  select '03', 'Kısıtlayıcı politika var: ' || x,
         case when exists (select 1 from pg_policies where policyname = x and permissive = 'RESTRICTIVE') then 'TAMAM' else 'HATA (03 uygulanmadıysa normal)' end, ''
    from unnest(array['cust_staff_r','orders_staff_r','loy_staff_r','mc_staff_r','inv_staff_r']) x
  union all
  select '03', 'Müşteri dalı kalmadı: ' || policyname,
         case when coalesce(qual, '') || coalesce(with_check, '') ~ '(user_id|customer_user)\s*=\s*auth\.uid\(\)' then 'HATA (03 uygulanmadıysa normal)' else 'TAMAM' end,
         'using=' || coalesce(qual, '-')
    from pg_policies where (schemaname = 'public' and tablename in ('customers','orders','loyalty_ledger','marketing_consents'))
                        or (schemaname = 'storage' and tablename = 'objects' and policyname like 'inv\_%')
  union all
  select '03', 'Eski müşteri fonksiyonu tarayıcıya kapalı: ' || x,
         case when has_function_privilege('authenticated', x, 'execute') then 'HATA (03 uygulanmadıysa normal)' else 'TAMAM' end, ''
    from unnest(array['public.customer_cancel_order(uuid)','public.set_marketing_consent(uuid,boolean,boolean)']) x
  union all
  select 'veri', 'Sayı: mağaza', 'BİLGİ', (select count(*)::text from public.stores)
  union all select 'veri', 'Sayı: ürün', 'BİLGİ', (select count(*)::text from public.products)
  union all select 'veri', 'Sayı: sipariş', 'BİLGİ', (select count(*)::text from public.orders)
  union all select 'veri', 'Sayı: müşteri (mağaza üyeliği)', 'BİLGİ', (select count(*)::text from public.customers)
  union all select 'veri', 'Sayı: ileti izni', 'BİLGİ', (select count(*)::text from public.marketing_consents)
  union all select 'veri', 'Sayı: ileti izni (granted=true)', 'BİLGİ', (select count(*)::text from public.marketing_consents where granted)
  union all select 'veri', 'Sayı: puan hareketi', 'BİLGİ', (select count(*)::text from public.loyalty_ledger)
  union all select 'veri', 'Sayı: kullanıcı (auth)', 'BİLGİ', (select count(*)::text from auth.users)
  union all select 'veri', 'Sayı: fatura dosyası', 'BİLGİ', (select count(*)::text from storage.objects where bucket_id = 'invoices')
  union all select 'veri', 'Açık mağaza bileti', 'BİLGİ', (select case when to_regclass('public.store_sessions') is null then 'tablo henüz yok (02 öncesi)' else (xpath('/row/c/text()', query_to_xml('select count(*) as c from public.store_sessions where revoked_at is null and expires_at > now()', false, true, '')))[1]::text end)
)
select asama, kontrol, durum, ayrinti from a
order by case when durum like 'HATA%' then 0 else 1 end, asama, kontrol;

rollback;
