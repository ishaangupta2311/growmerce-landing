-- Invoices: the store's address under "Billed to". Shopify's Partner API,
-- where the charges are read, has none, so the app the store uses is asked
-- for it after the invoice is issued. Null: not known yet, asked again on the
-- next read. An empty list: the app answered that it has none, so it is not
-- asked again. Once filled, it is never changed.
alter table apps.invoice add column if not exists buyer_address text[]
  check (buyer_address is null or (cardinality(buyer_address) <= 8 and length(array_to_string(buyer_address, '')) <= 1600));
