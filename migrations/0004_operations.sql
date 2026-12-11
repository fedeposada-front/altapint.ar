-- Operations: manually managed fulfillment and return cases. No money movement.
ALTER TABLE commerce_orders ADD COLUMN ops_revision INTEGER NOT NULL DEFAULT 0 CHECK (ops_revision >= 0 AND ops_revision < 9007199254740991);
ALTER TABLE commerce_orders ADD COLUMN carrier TEXT CHECK (carrier IS NULL OR length(carrier) BETWEEN 1 AND 80);
ALTER TABLE commerce_orders ADD COLUMN tracking_code TEXT CHECK (tracking_code IS NULL OR length(tracking_code) BETWEEN 1 AND 120);
ALTER TABLE commerce_orders ADD COLUMN return_state TEXT NOT NULL DEFAULT 'none' CHECK (return_state IN ('none','open','closed'));
ALTER TABLE commerce_orders ADD COLUMN return_note TEXT CHECK (return_note IS NULL OR length(return_note) BETWEEN 1 AND 500);
ALTER TABLE commerce_orders ADD COLUMN ops_actor TEXT CHECK (ops_actor IS NULL OR length(ops_actor) BETWEEN 1 AND 128);
CREATE INDEX commerce_orders_recent ON commerce_orders(created_at DESC, id DESC);
CREATE TABLE commerce_order_events (
  seq INTEGER PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES commerce_orders(id),
  kind TEXT NOT NULL CHECK (kind IN ('operations','payment')),
  actor TEXT NOT NULL,
  payment_state TEXT NOT NULL,
  inventory_state TEXT NOT NULL,
  fulfillment_state TEXT NOT NULL,
  return_state TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
CREATE INDEX commerce_order_events_lookup ON commerce_order_events(order_id, seq DESC);
CREATE TRIGGER commerce_ops_guard BEFORE UPDATE OF fulfillment_state, carrier, tracking_code, return_state, return_note ON commerce_orders
WHEN OLD.fulfillment_state <> NEW.fulfillment_state OR OLD.carrier IS NOT NEW.carrier OR OLD.tracking_code IS NOT NEW.tracking_code OR OLD.return_state <> NEW.return_state OR OLD.return_note IS NOT NEW.return_note
BEGIN
  SELECT CASE WHEN NEW.ops_revision <> OLD.ops_revision + 1 OR NEW.ops_actor IS NULL
    THEN RAISE(ABORT,'invalid_ops_revision') END;
  SELECT CASE WHEN OLD.fulfillment_state <> NEW.fulfillment_state AND NOT (
    NEW.payment_state = 'paid' AND NEW.inventory_state = 'consumed' AND NEW.return_state = 'none'
    AND NOT EXISTS(SELECT 1 FROM commerce_payment_signals WHERE order_id = OLD.id)
    AND ((OLD.fulfillment_state = 'unfulfilled' AND NEW.fulfillment_state = 'processing')
      OR (OLD.fulfillment_state = 'processing' AND NEW.fulfillment_state = 'fulfilled'))
    AND (NEW.fulfillment_state <> 'fulfilled' OR NEW.fulfillment_method = 'pickup'
      OR (NEW.carrier IS NOT NULL AND NEW.tracking_code IS NOT NULL))
  ) THEN RAISE(ABORT,'invalid_fulfillment_transition') END;
  SELECT CASE WHEN (OLD.carrier IS NOT NEW.carrier OR OLD.tracking_code IS NOT NEW.tracking_code)
    AND NOT (NEW.fulfillment_method = 'delivery' AND NEW.payment_state = 'paid'
      AND NEW.inventory_state = 'consumed' AND NEW.return_state = 'none'
      AND NEW.fulfillment_state IN ('processing','fulfilled') AND NEW.carrier IS NOT NULL AND NEW.tracking_code IS NOT NULL)
    THEN RAISE(ABORT,'invalid_tracking') END;
  SELECT CASE WHEN OLD.return_state <> NEW.return_state AND NOT (
    (OLD.return_state = 'none' AND NEW.return_state = 'open' AND NEW.inventory_state = 'consumed' AND NEW.return_note IS NOT NULL)
    OR (OLD.return_state = 'open' AND NEW.return_state = 'closed' AND NEW.return_note IS NOT NULL)
  ) THEN RAISE(ABORT,'invalid_return_transition') END;
END;
CREATE TRIGGER commerce_ops_history AFTER UPDATE OF ops_revision ON commerce_orders
WHEN OLD.ops_revision <> NEW.ops_revision
BEGIN
  INSERT INTO commerce_order_events(order_id,kind,actor,payment_state,inventory_state,fulfillment_state,return_state)
  VALUES(NEW.id,'operations',NEW.ops_actor,NEW.payment_state,NEW.inventory_state,NEW.fulfillment_state,NEW.return_state);
END;
CREATE TRIGGER commerce_payment_history AFTER UPDATE OF payment_state,inventory_state ON commerce_orders
WHEN OLD.payment_state <> NEW.payment_state OR OLD.inventory_state <> NEW.inventory_state
BEGIN
  INSERT INTO commerce_order_events(order_id,kind,actor,payment_state,inventory_state,fulfillment_state,return_state)
  VALUES(NEW.id,'payment','mercadopago',NEW.payment_state,NEW.inventory_state,NEW.fulfillment_state,NEW.return_state);
END;
-- At most one pending signal per already-linked order. No raw webhook or PII retained.
CREATE TABLE commerce_payment_signals (
  order_id TEXT PRIMARY KEY NOT NULL REFERENCES commerce_orders(id),
  signal_token TEXT NOT NULL CHECK (length(signal_token) = 36),
  received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
