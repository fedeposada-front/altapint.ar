#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
target="$root/commerce"
upstream="https://github.com/ddyy/minshop.git"
revision="c964bf746926ae039a97d69720eee26fb97ba06f"

if [[ ! -e "$target" ]]; then
  tmp="$(mktemp -d "$root/.commerce-import.XXXXXX")"
  trap 'rm -rf -- "$tmp"' EXIT
  git -C "$tmp" init -q
  git -C "$tmp" fetch --depth=1 "$upstream" "$revision"
  git -C "$tmp" checkout --detach FETCH_HEAD
  git -C "$tmp" archive HEAD | tar -xf - -C "$tmp"
  rm -rf -- "$tmp/.git"
  mv -- "$tmp" "$target"
  trap - EXIT
fi
if [[ ! -f "$target/package.json" || ! -f "$target/LICENSE" ]]; then
  echo "commerce/ already exists but is not the expected application; stopping." >&2
  exit 1
fi
if [[ "${1:-}" == "--source-only" ]]; then exit 0; fi
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a<22||(a===22&&b<12)){console.error("Node >=22.12 required");process.exit(1)}'
cd "$target"
npm ci
if [[ ! -f .dev.vars ]]; then
  npm run provision:local -- --seed
fi
npm run dev -- --host 127.0.0.1
