#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
repo="$PWD"
port="${ALTAPINT_PAGES_TEST_PORT:-8788}"
if [[ ! "$port" =~ ^[1-9][0-9]{3,4}$ ]] || (( port > 65535 )); then
  echo "ALTAPINT_PAGES_TEST_PORT debe ser un puerto entre 1000 y 65535." >&2
  exit 1
fi
scratch="$(mktemp -d "${TMPDIR:-/tmp}/altapint-pages.XXXXXX")"
origin="https://localhost:$port"
server_pid=''
cleanup() {
  if [[ -n "$server_pid" ]]; then
    kill "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
  fi
  rm -rf -- "$scratch"
}
trap cleanup EXIT

export XDG_CONFIG_HOME="$scratch/config" WRANGLER_SEND_METRICS=false CI=true
mkdir -p "$XDG_CONFIG_HOME"
wrangler="$(npm exec --yes --package=wrangler@4.171.0 -- which wrangler)"
VITE_COMMERCE_CATALOG_ENABLED=0 npm run build

ln -s "$repo/functions" "$scratch/functions"
ln -s "$repo/dist" "$scratch/dist"
ln -s "$repo/migrations" "$scratch/migrations"
cat > "$scratch/wrangler.toml" <<'TOML'
name = "altapint-local-fixture"
compatibility_date = "2026-12-04"
pages_build_output_dir = "./dist"

[[d1_databases]]
binding = "COMMERCE_DB"
database_name = "altapint-local-fixture"
database_id = "00000000-0000-4000-8000-000000000008"
migrations_dir = "./migrations"
TOML

openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 1 -subj /CN=localhost \
  -addext subjectAltName=DNS:localhost,IP:127.0.0.1 \
  -keyout "$scratch/key.pem" -out "$scratch/cert.pem" 2>"$scratch/openssl.log" ||
  { cat "$scratch/openssl.log" >&2; exit 1; }

cd "$scratch"
"$wrangler" d1 migrations apply COMMERCE_DB --local --persist-to "$scratch/state"
"$wrangler" pages dev --persist-to "$scratch/state" --ip 127.0.0.1 --port "$port" \
  --local-protocol https --https-key-path "$scratch/key.pem" --https-cert-path "$scratch/cert.pem" \
  --binding COMMERCE_CATALOG_ENABLED=1 --binding "COMMERCE_ORIGIN=$origin" \
  --binding COMMERCE_OPERATIONS_ENABLED=1 >"$scratch/pages.log" 2>&1 &
server_pid=$!

request() {
  curl --silent --show-error --max-time 5 --cacert "$scratch/cert.pem" "$@"
}
for ((attempt=0; attempt<60; attempt++)); do
  if request --fail "$origin/" >"$scratch/index.html" 2>/dev/null; then break; fi
  if ! kill -0 "$server_pid" 2>/dev/null; then cat "$scratch/pages.log" >&2; exit 1; fi
  sleep 0.5
done
if ! grep -q '<title>ALTAPINT.AR' "$scratch/index.html"; then cat "$scratch/pages.log" >&2; exit 1; fi

expect_status() {
  local expected="$1" url="$2"
  shift 2
  local actual
  actual="$(request --output /dev/null --write-out '%{http_code}' "$url" "$@")"
  if [[ "$actual" != "$expected" ]]; then
    printf 'Para %s se esperaba HTTP %s y se recibió %s\n' "$url" "$expected" "$actual" >&2
    exit 1
  fi
}
request --fail "$origin/api/catalog" | jq -e \
  '(.products | length == 12) and all(.products[]; .currency == "ARS" and .stock_status == "unknown")' >/dev/null
expect_status 200 "$origin/catalog/acuario-cian-lima/hero-front.webp" --head
expect_status 403 "$origin/api/admin/catalog"
expect_status 403 "$origin/api/admin/catalog/content"
expect_status 403 "$origin/api/admin/catalog/media"
expect_status 503 "$origin/media/p/acuario-cian-lima/00000000-0000-4000-8000-000000000000.webp"
expect_status 403 "$origin/api/admin/orders"
expect_status 503 "$origin/api/checkout"
expect_status 404 "$origin/api/payments/webhook"
expect_status 503 "https://127.0.0.1:$port/api/catalog"
request --fail "$origin/api/cart/quote" -H "Origin: $origin" -H 'Content-Type: application/json' \
  --data '{"items":[{"sku":"acuario-cian-lima","quantity":1}]}' |
  jq -e '.checkout_available == false and .lines[0].status == "unknown_stock"' >/dev/null
printf 'Pages local: ocho migraciones, estáticos, catálogo, cotización y bloqueos verificados.\n'
