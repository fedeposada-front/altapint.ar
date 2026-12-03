-- Initial commercial catalog snapshot, 2026-12-03.
-- Source: src/data/products.js (80ca3876ae86ba9707898e30dd31a175569e512c).
-- Monetary values are integer ARS centavos. No stock quantities were supplied.
-- This migration does not enable sales. Apply only once via D1 migrations.
CREATE TABLE catalog_skus (
  sku TEXT PRIMARY KEY NOT NULL CHECK (length(sku) BETWEEN 1 AND 100),
  currency TEXT NOT NULL DEFAULT 'ARS' CHECK (currency = 'ARS'),
  price_minor INTEGER NOT NULL CHECK (price_minor BETWEEN 1 AND 99999999999),
  stock_on_hand INTEGER CHECK (stock_on_hand IS NULL OR stock_on_hand >= 0),
  stock_reserved INTEGER NOT NULL DEFAULT 0 CHECK (stock_reserved >= 0),
  sales_enabled INTEGER NOT NULL DEFAULT 0 CHECK (sales_enabled IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ((stock_on_hand IS NULL AND stock_reserved = 0 AND sales_enabled = 0)
      OR (stock_on_hand IS NOT NULL AND stock_reserved <= stock_on_hand))
) STRICT;

INSERT INTO catalog_skus (sku, price_minor) VALUES
  ('acuario-cian-lima', 4269000),
  ('bulevar-lima', 3779000),
  ('cairo-mandarina-humo', 5699000),
  ('liniers-carey-habana', 4929000),
  ('malba-rosa-mosaico', 4930000),
  ('marmol-botanico', 3509000),
  ('mercer-mandarina', 4849000),
  ('nebula-rubi', 4839000),
  ('ravena-esmeralda-chicle', 4279000),
  ('riachuelo-hueso-carbon', 4739000),
  ('riada-mandarina', 5309000),
  ('rivadavia-petroleo', 5129000);
