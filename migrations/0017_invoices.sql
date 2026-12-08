-- Invoices: one for every charge Shopify takes for one of your apps, read from
-- the Partner API (src/lib/invoices). An invoice is issued once and never
-- changes: the amounts, the store and your own details are copied onto the row
-- when it is issued, so a later change of address or plan does not rewrite an
-- old invoice. Numbers run in one sequence per Indian financial year (April to
-- March), across every app, with no gaps.
--
-- Re-runnable, like every migration here.

-- Your details as they appear on every invoice, and the monthly email. One row.
create table if not exists apps.invoice_settings (
  id              boolean primary key default true check (id),
  -- The business the invoice is from. Invoices are only issued once it is set.
  seller_name     text not null default '' check (length(seller_name) <= 120),
  -- Address, GSTIN, email: printed under the name, line by line.
  seller_details  text not null default '' check (length(seller_details) <= 1000),
  -- Printed at the foot of every invoice, such as a line about tax.
  note            text not null default '' check (length(note) <= 600),
  -- Starts every invoice number: GM/26-27/0001. At most five characters keeps
  -- a number inside the 16 characters a GST invoice number may have.
  prefix          text not null default 'GM' check (prefix ~ '^[A-Z0-9]{1,5}$'),
  -- The monthly email: last month's invoices, sent early on the 1st.
  email_on        boolean not null default false,
  email_to        text[] not null default '{}' check (cardinality(email_to) <= 10),
  email_cc        text[] not null default '{}' check (cardinality(email_cc) <= 10),
  updated_by      text,
  updated_at      timestamptz not null default now()
);

create table if not exists apps.invoice (
  id              bigint generated always as identity primary key,
  -- Shopify's id for the charge (gid://partners/AppSubscriptionSale/…): one
  -- invoice per charge, however many times the charges are read.
  transaction_id  text not null unique check (length(transaction_id) between 1 and 200),
  -- "2026-27": the financial year of the invoice date, in India.
  fiscal_year     text not null check (fiscal_year ~ '^[0-9]{4}-[0-9]{2}$'),
  seq             integer not null check (seq > 0),
  number          text not null unique check (length(number) between 1 and 24),
  -- The charge's moment; the invoice date is its day in India.
  charged_at      timestamptz not null,
  -- Not a foreign key: an invoice outlives the app being removed from the admin.
  app_id          text not null,
  app_name        text not null,
  -- Shopify's id for the app (the Partner app id): which app's charges have
  -- been read up to where, whatever the app is called here.
  partner_app_id  text not null check (partner_app_id ~ '^[0-9]+$'),
  shop_domain     text not null check (shop_domain ~ '^[a-z0-9][a-z0-9.-]*\.myshopify\.com$'),
  store_name      text not null,
  -- subscription, usage or one_time.
  kind            text not null check (kind in ('subscription', 'usage', 'one_time')),
  description     text not null,
  -- What the store paid, and what reached you after Shopify's cut. Net is
  -- null when Shopify gave none.
  currency        text not null check (currency ~ '^[A-Z]{3}$'),
  gross           numeric(14, 2) not null check (gross > 0),
  net             numeric(14, 2),
  seller_name     text not null,
  seller_details  text not null,
  note            text not null,
  created_at      timestamptz not null default now(),
  unique (fiscal_year, seq)
);

create index if not exists invoice_charged_at on apps.invoice (charged_at);

-- Each month's email: claimed before it is sent, so two runs never send it twice.
create table if not exists apps.invoice_mailing (
  -- The first day of the month the invoices are for.
  month       date primary key,
  status      text not null check (status in ('sending', 'sent', 'failed', 'unsure')),
  attempted_at timestamptz not null default now(),
  sent_at     timestamptz,
  recipients  text,
  invoices    integer,
  error       text
);

-- How far each Shopify app's charges have been read with nothing left out:
-- every charge before complete_until was readable and is invoiced (or names
-- no store). Later reads start a little before it; it never moves past a
-- charge Shopify sent that could not be read, so that one is read again.
create table if not exists apps.invoice_read (
  partner_app_id  text primary key check (partner_app_id ~ '^[0-9]+$'),
  complete_until  timestamptz not null,
  updated_at      timestamptz not null default now()
);

alter table apps.invoice_settings enable row level security;
alter table apps.invoice enable row level security;
alter table apps.invoice_mailing enable row level security;
alter table apps.invoice_read enable row level security;
