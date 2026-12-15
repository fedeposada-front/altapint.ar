-- Prepared order and inventory model. No sales are enabled by this migration.
CREATE TABLE commerce_orders (
  id TEXT PRIMARY KEY NOT NULL CHECK (length(id) = 36),
  idempotency_hash TEXT NOT NULL UNIQUE CHECK (length(idempotency_hash) = 64),
  request_hash TEXT NOT NULL CHECK (length(request_hash) = 64),
  currency TEXT NOT NULL DEFAULT 'ARS' CHECK (currency = 'ARS'),
  subtotal_minor INTEGER NOT NULL CHECK (subtotal_minor BETWEEN 1 AND 12000000000000),
  shipping_minor INTEGER NOT NULL CHECK (shipping_minor BETWEEN 0 AND 99999999999),
  total_minor INTEGER NOT NULL CHECK (total_minor = subtotal_minor + shipping_minor),
  fulfillment_method TEXT NOT NULL CHECK (fulfillment_method IN ('pickup', 'delivery')),
  fulfillment_snapshot TEXT NOT NULL CHECK (length(fulfillment_snapshot) BETWEEN 1 AND 4096),
  payment_state TEXT NOT NULL DEFAULT 'reserved' CHECK (payment_state IN ('reserved','pending','paid','canceled','review')),
  inventory_state TEXT NOT NULL DEFAULT 'held' CHECK (inventory_state IN ('held','consumed','released')),
  fulfillment_state TEXT NOT NULL DEFAULT 'unfulfilled' CHECK (fulfillment_state IN ('unfulfilled','processing','fulfilled','canceled')),
  provider_order_id TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ((payment_state IN ('reserved','pending') AND inventory_state = 'held')
      OR (payment_state = 'paid' AND inventory_state = 'consumed')
      OR (payment_state = 'canceled' AND inventory_state = 'released')
      OR payment_state = 'review')
) STRICT;

CREATE TABLE commerce_order_items (
  order_id TEXT NOT NULL REFERENCES commerce_orders(id),
  sku TEXT NOT NULL REFERENCES catalog_skus(sku),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  unit_price_minor INTEGER NOT NULL CHECK (unit_price_minor BETWEEN 1 AND 99999999999),
  PRIMARY KEY (order_id, sku)
) STRICT;

CREATE INDEX commerce_orders_reconciliation ON commerce_orders(payment_state, created_at);

-- Guard is evaluated inside the batch transaction; an UPDATE affecting zero rows
-- is not treated as success. Every inventory write advances the L2 revision.
CREATE TRIGGER commerce_reserve_item BEFORE INSERT ON commerce_order_items
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM commerce_orders WHERE id = NEW.order_id
      AND payment_state = 'reserved' AND inventory_state = 'held'
  ) THEN RAISE(ABORT, 'order_not_reservable') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM catalog_skus WHERE sku = NEW.sku AND sales_enabled = 1
      AND stock_on_hand IS NOT NULL AND stock_on_hand - stock_reserved >= NEW.quantity
      AND price_minor = NEW.unit_price_minor AND currency = 'ARS'
  ) THEN RAISE(ABORT, 'stock_or_price_changed') END;
  UPDATE catalog_skus SET stock_reserved = stock_reserved + NEW.quantity,
    revision = revision + 1, updated_at = CURRENT_TIMESTAMP WHERE sku = NEW.sku;
END;

CREATE TRIGGER commerce_items_immutable_update BEFORE UPDATE ON commerce_order_items
BEGIN SELECT RAISE(ABORT, 'immutable_order_item'); END;
CREATE TRIGGER commerce_items_immutable_delete BEFORE DELETE ON commerce_order_items
BEGIN SELECT RAISE(ABORT, 'immutable_order_item'); END;

-- Only a verified provider transition may call this path from the service.
-- A repeat or a late approval after release never consumes stock twice.
CREATE TRIGGER commerce_inventory_transition BEFORE UPDATE OF inventory_state ON commerce_orders
WHEN OLD.inventory_state <> NEW.inventory_state
BEGIN
  SELECT CASE WHEN OLD.inventory_state <> 'held'
    OR NEW.inventory_state NOT IN ('consumed','released')
    THEN RAISE(ABORT, 'invalid_inventory_transition') END;
  SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM commerce_order_items WHERE order_id = OLD.id)
    OR EXISTS (
      SELECT 1 FROM commerce_order_items i LEFT JOIN catalog_skus c ON c.sku = i.sku
      WHERE i.order_id = OLD.id AND (c.sku IS NULL OR c.stock_on_hand IS NULL
        OR c.stock_reserved < i.quantity OR c.stock_on_hand < i.quantity)
    ) THEN RAISE(ABORT, 'reservation_inconsistent') END;
  UPDATE catalog_skus SET
    stock_on_hand = stock_on_hand - CASE WHEN NEW.inventory_state = 'consumed'
      THEN (SELECT quantity FROM commerce_order_items WHERE order_id = OLD.id AND sku = catalog_skus.sku) ELSE 0 END,
    stock_reserved = stock_reserved - (SELECT quantity FROM commerce_order_items WHERE order_id = OLD.id AND sku = catalog_skus.sku),
    revision = revision + 1, updated_at = CURRENT_TIMESTAMP
  WHERE sku IN (SELECT sku FROM commerce_order_items WHERE order_id = OLD.id);
END;
