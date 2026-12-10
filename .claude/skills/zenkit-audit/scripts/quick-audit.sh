#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-.}"
EXCLUDES=(
  --exclude-dir=node_modules
  --exclude-dir=.git
  --exclude-dir=dist
  --exclude-dir=build
  --exclude-dir=.next
  --exclude-dir=.nuxt
  --exclude-dir=coverage
  --exclude='*.md'
  --exclude=quick-audit.sh
)
EXTENSIONS=(
  --include='*.html'
  --include='*.htm'
  --include='*.js'
  --include='*.jsx'
  --include='*.ts'
  --include='*.tsx'
  --include='*.vue'
  --include='*.svelte'
  --include='*.astro'
  --include='*.css'
)

scan() {
  local label="$1"
  local pattern="$2"
  local matches
  matches="$(grep -rnE "${EXCLUDES[@]}" "${EXTENSIONS[@]}" "$pattern" "$TARGET" 2>/dev/null || true)"
  if [[ -n "$matches" ]]; then
    printf '\n[%s]\n%s\n' "$label" "$matches"
  fi
}

echo "Running zenkit quick-audit on: $TARGET"

scan "Unsafe DOM / JS Sinks" '(innerHTML\s*=|dangerouslySetInnerHTML|document\.write\s*\(|\beval\s*\(|new Function\s*\()'
scan "Potential Hardcoded Secrets" '(sk_live_[0-9A-Za-z]+|AKIA[0-9A-Z]{16}|ghp_[0-9A-Za-z]{36}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----)'
scan "Disabled Pinch-to-Zoom" '(user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b)'

BLANK_LINKS="$(grep -rnE "${EXCLUDES[@]}" "${EXTENSIONS[@]}" 'target=["'\'']_blank["'\'']' "$TARGET" 2>/dev/null | grep -vE 'noopener' || true)"
if [[ -n "$BLANK_LINKS" ]]; then
  printf '\n[External Links Missing noopener]\n%s\n' "$BLANK_LINKS"
fi

IMG_NO_ALT="$(grep -rnE "${EXCLUDES[@]}" "${EXTENSIONS[@]}" '<img\b[^>]*>' "$TARGET" 2>/dev/null | grep -vE '\balt=' || true)"
if [[ -n "$IMG_NO_ALT" ]]; then
  printf '\n[Images Missing alt Attribute]\n%s\n' "$IMG_NO_ALT"
fi

echo ""
echo "quick-audit complete."
