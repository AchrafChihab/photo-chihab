#!/bin/bash
# Runs on the hosting, sent over SSH by .github/workflows/deploy.yml:
#   deploy-remote.sh <web folder> activate|rollback <release>
# Releases are kept outside the web folder. In the web folder, only files that a release put there are ever replaced or removed.
set -euo pipefail

DOCROOT="${1%/}" ACTION="$2" RELEASE="$3"
BASE="${PHOTO_CHIHAB_BASE:-$HOME/photo-chihab-releases}"
KEEP=5

fail() { echo "ERROR: $*" >&2; exit 1; }
files() { (cd "$1" && find . -type f | LC_ALL=C sort); }
state() { cat "$BASE/$1" 2>/dev/null || true; }

[[ "$DOCROOT" == /*/* && -d "$DOCROOT" ]] || fail "web folder not found: $DOCROOT"
[[ "$RELEASE" =~ ^[0-9A-Za-z-]+$ ]] || fail "bad release name"

# Files of release $1 that release $2 (or nothing) does not have.
only_in() {
  if [[ -z "$2" ]]; then files "$BASE/$1"; return; fi
  # Code of the old release stays a while, for visitors with a page open.
  # Plain files, not <(...): the hosting's restricted shell has no /dev/fd.
  files "$BASE/$1" > "$BASE/.old"
  files "$BASE/$2" > "$BASE/.new"
  LC_ALL=C comm -23 "$BASE/.old" "$BASE/.new" | { grep -v '^\./_next/static/' || true; }
}

# publish <new release or ""> <release it replaces or "">
publish() {
  local new="$1" old="$2" f
  if [[ -n "$new" ]]; then
    # Code and photos first, pages last: no page is ever ahead of its files.
    cp -R "$BASE/$new/_next" "$BASE/$new/_img" "$DOCROOT/"
    cp -R "$BASE/$new/." "$DOCROOT/"
  fi
  [[ -n "$old" ]] || return 0
  only_in "$old" "$new" | while IFS= read -r f; do
    rm -f "${DOCROOT:?}/${f:?}"
    (cd "$DOCROOT" && rmdir -p "$(dirname "${f#./}")" 2>/dev/null) || true
  done
}

case "$ACTION" in
  activate)
    [[ -f "$BASE/$RELEASE/index.html" && -d "$BASE/$RELEASE/_next" ]] || fail "release $RELEASE is incomplete"
    current="$(state current)"
    if [[ -z "$current" ]]; then
      # First time here: refuse a folder that already holds a website, and keep a copy of any file we replace.
      for f in index.html index.php wp-config.php; do
        [[ ! -e "$DOCROOT/$f" ]] || fail "$DOCROOT already holds a website ($f). Nothing was changed."
      done
      files "$BASE/$RELEASE" | while IFS= read -r f; do
        [[ ! -e "$DOCROOT/$f" ]] || { mkdir -p "$BASE/original/$(dirname "$f")"; cp -p "$DOCROOT/$f" "$BASE/original/$f"; }
      done
    fi
    [[ "$current" == "$RELEASE" ]] || echo "$current" > "$BASE/previous"
    echo "$RELEASE" > "$BASE/current"
    publish "$RELEASE" "$current"
    find "${DOCROOT:?}/_next/static" -type f -mtime +30 -delete
    # Remove old releases, never the two in use.
    (cd "$BASE" && ls -1dt */ | tr -d / | grep -vxF -e "$RELEASE" -e "${current:-$RELEASE}" -e original | tail -n +$((KEEP - 1)) |
      while IFS= read -r r; do rm -rf "${BASE:?}/${r:?}"; done) || true
    echo "Live: $RELEASE (before: ${current:-nothing})"
    ;;
  rollback)
    [[ "$(state current)" == "$RELEASE" ]] || { echo "$RELEASE is not live, nothing to undo"; exit 0; }
    previous="$(state previous)"
    publish "$previous" "$RELEASE"
    [[ -n "$previous" || ! -d "$BASE/original" ]] || cp -Rp "$BASE/original/." "$DOCROOT/"
    echo "$previous" > "$BASE/current"
    echo "Back to: ${previous:-the folder as it was}"
    ;;
  *) fail "unknown action $ACTION" ;;
esac
