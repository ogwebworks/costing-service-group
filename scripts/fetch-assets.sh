#!/usr/bin/env bash
# Download every image/video listed in assets/manifest.csv into assets/source/<group>/<file>.
# For WordPress resized files (e.g. Foo-800x459.jpg or Foo-e1510071557194.jpg) it first tries
# the full-size original (Foo.jpg) and falls back to the listed URL.
#
# Usage: bash scripts/fetch-assets.sh        (run from the repo root; needs curl)
set -euo pipefail

cd "$(dirname "$0")/.."
manifest="assets/manifest.csv"
out="assets/source"
mkdir -p "$out"

ok=0; fail=0; failed=()

fetch() { # url dest
  curl -fsSL --retry 2 --max-time 120 -A "Mozilla/5.0 (asset-fetch for CSG redesign concept)" -o "$2" "$1"
}

original_of() { # strip WordPress size / edit suffix before the extension
  sed -E 's/-([0-9]+x[0-9]+|e[0-9]{10,})(\.[A-Za-z0-9]+)$/\2/' <<<"$1"
}

while IFS=, read -r group file url _note; do
  [[ "$group" == "group" || -z "$url" ]] && continue
  mkdir -p "$out/$group"
  dest="$out/$group/$file"
  if [[ -s "$dest" ]]; then ok=$((ok+1)); continue; fi

  orig="$(original_of "$url")"
  if [[ "$orig" != "$url" ]] && fetch "$orig" "$dest" 2>/dev/null; then
    echo "✓ $file (full-size original)"; ok=$((ok+1)); continue
  fi
  if fetch "$url" "$dest"; then
    echo "✓ $file"; ok=$((ok+1))
  else
    rm -f "$dest"; echo "✗ $file  <- $url" >&2; fail=$((fail+1)); failed+=("$file")
  fi
done < "$manifest"

echo
echo "Downloaded: $ok   Failed: $fail"
if (( fail > 0 )); then printf '  missing: %s\n' "${failed[@]}"; exit 1; fi
