-- Optimistic concurrency for catalog administration. No sales are enabled.
ALTER TABLE catalog_skus ADD COLUMN revision INTEGER NOT NULL DEFAULT 0
  CHECK (revision BETWEEN 0 AND 9007199254740990);
ALTER TABLE catalog_skus ADD COLUMN admin_updated_by TEXT
  CHECK (admin_updated_by IS NULL OR length(admin_updated_by) BETWEEN 1 AND 128);
