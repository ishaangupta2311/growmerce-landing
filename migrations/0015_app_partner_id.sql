-- Your apps: the app's id in the Shopify Partner Dashboard, the number after
-- /apps/ in its address. With it the admin reads the charges Shopify took for
-- the app from the Partner API (src/lib/apps/charges.ts). Optional: apps that
-- are not Shopify apps, or not set up yet, leave it empty.

alter table apps.app add column if not exists partner_app_id text
  check (partner_app_id ~ '^[0-9]{1,20}$');
