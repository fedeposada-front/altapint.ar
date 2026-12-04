ALTER TABLE commerce_orders ADD COLUMN tracking_hash TEXT
  CHECK (tracking_hash IS NULL OR length(tracking_hash) = 64);
ALTER TABLE commerce_orders ADD COLUMN checkout_started_at TEXT;
ALTER TABLE commerce_orders ADD COLUMN checkout_url TEXT;
CREATE UNIQUE INDEX commerce_tracking_hash ON commerce_orders(tracking_hash);

CREATE TABLE commerce_checkout_limits (
  scope TEXT PRIMARY KEY,
  window INTEGER NOT NULL,
  attempts INTEGER NOT NULL CHECK (attempts > 0)
) STRICT;
CREATE INDEX commerce_checkout_limits_window ON commerce_checkout_limits(window);
