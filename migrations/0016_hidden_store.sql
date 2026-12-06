-- Your apps: stores an admin took out of tracking, such as test stores and
-- Shopify's app-review stores. They leave the app's figures and the main
-- store list, and stay under "Hidden" to bring back. Keyed by the app's own
-- store id ("shopify:<shop>"), like starred_store, so a store that
-- uninstalls and returns stays hidden.
create table if not exists apps.hidden_store (
  app_id     text not null references apps.app (id) on delete cascade,
  store_id   text not null check (length(store_id) between 1 and 300),
  hidden_by  text not null,
  hidden_at  timestamptz not null default now(),
  primary key (app_id, store_id)
);

-- The store's Shopify address when it has one, kept so its plan and charges
-- stay out of the figures even when the app's list leaves its row out.
alter table apps.hidden_store add column if not exists shop_domain text
  check (shop_domain ~ '^[a-z0-9][a-z0-9.-]*\.myshopify\.com$');

alter table apps.hidden_store enable row level security;
