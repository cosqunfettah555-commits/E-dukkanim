-- e-Dükkanım · v48 · 03_rls.sql — müşteri için doğrudan tablo erişimi kapanır; yalnızca biletli fonksiyonlar
-- Mağaza sahibi (owns_store) ve platform yöneticisi (is_admin) erişimleri DEĞİŞMEZ.
-- Kısıtlayıcı (RESTRICTIVE) politikalar diğer tüm politikalarla VE ile birleşir: ileride eklenecek gevşek bir politika
-- müşteri verisini açamaz. Politika adları korunur (yeniden adlandırma yok). İki kez çalıştırılabilir.

-- ---------- customers ----------
drop policy if exists cust_self_sel on public.customers;
create policy cust_self_sel on public.customers for select using (public.owns_store(store_id) or public.is_admin());
drop policy if exists cust_self_ins on public.customers;
drop policy if exists cust_self_upd on public.customers;
drop policy if exists cust_staff_r on public.customers;
create policy cust_staff_r on public.customers as restrictive for all
  using (public.owns_store(store_id) or public.is_admin()) with check (public.owns_store(store_id) or public.is_admin());

-- ---------- orders ----------
drop policy if exists orders_read on public.orders;
create policy orders_read on public.orders for select using (public.owns_store(store_id) or public.is_admin());
drop policy if exists orders_staff_r on public.orders;
create policy orders_staff_r on public.orders as restrictive for all
  using (public.owns_store(store_id) or public.is_admin()) with check (public.owns_store(store_id) or public.is_admin());

-- ---------- loyalty_ledger ----------
drop policy if exists loy_read on public.loyalty_ledger;
create policy loy_read on public.loyalty_ledger for select using (public.owns_store(store_id) or public.is_admin());
drop policy if exists loy_staff_r on public.loyalty_ledger;
create policy loy_staff_r on public.loyalty_ledger as restrictive for all
  using (public.owns_store(store_id) or public.is_admin()) with check (public.owns_store(store_id) or public.is_admin());

-- ---------- marketing_consents ----------
drop policy if exists mc_read on public.marketing_consents;
create policy mc_read on public.marketing_consents for select using (public.owns_store(store_id) or public.is_admin());
drop policy if exists mc_staff_r on public.marketing_consents;
create policy mc_staff_r on public.marketing_consents as restrictive for all
  using (public.owns_store(store_id) or public.is_admin()) with check (public.owns_store(store_id) or public.is_admin());

-- ---------- storage.objects · faturalar ----------
drop policy if exists inv_customer_read on storage.objects;
drop policy if exists inv_owner_all on storage.objects;
create policy inv_owner_all on storage.objects for all to authenticated
  using (bucket_id = 'invoices' and public.owns_store(public.try_uuid((storage.foldername(name))[1])))
  with check (bucket_id = 'invoices' and public.owns_store(public.try_uuid((storage.foldername(name))[1])));
drop policy if exists inv_staff_r on storage.objects;
create policy inv_staff_r on storage.objects as restrictive for all
  using (bucket_id <> 'invoices' or public.owns_store(public.try_uuid((storage.foldername(name))[1])) or public.is_admin())
  with check (bucket_id <> 'invoices' or public.owns_store(public.try_uuid((storage.foldername(name))[1])) or public.is_admin());

-- ---------- Eski müşteri fonksiyonları: tarayıcıdan çağrılamaz (yalnızca biletli sürümleri) ----------
-- customer_cancel_order / set_marketing_consent auth.uid() ile çalışıyordu; bilet modelinde musteri_* üzerinden çağrılır.
revoke execute on function public.customer_cancel_order(uuid) from public, anon, authenticated;
revoke execute on function public.set_marketing_consent(uuid, boolean, boolean) from public, anon, authenticated;

-- Not: Şahıs işletmesinin T.C. Kimlik No'su vitrin verisinde (stores.pub) zaten maskeli tutuluyor (mevcut şemadaki
-- tetikleyici ve ön yüz). get_storefront bu yüzden DEĞİŞTİRİLMEDİ; testlerde maskelemenin sürdüğü ayrıca doğrulanır.
