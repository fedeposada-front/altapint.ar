-- A paid order claims its confirmation email once. A failed send releases the claim so a later signal retries.
ALTER TABLE commerce_orders ADD COLUMN confirmation_email_at TEXT;
