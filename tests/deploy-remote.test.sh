#!/bin/bash
# Checks deploy-remote.sh on a throwaway folder: other files survive, rollback restores, an existing site is refused.
set -euo pipefail
S="$(cd "$(dirname "$0")/.." && pwd)/scripts/deploy-remote.sh"
T="$(mktemp -d)"
export PHOTO_CHIHAB_BASE="$T/rel"; W="$T/web"
mkdir -p "$W/.well-known" "$W/cgi-bin"; echo cert > "$W/.well-known/x"; echo other > "$W/other.txt"; echo theirs > "$W/.htaccess"
ok() { "$@" || { echo "FAILED: $*"; exit 1; }; }
has() { ok test "$(cat "$W/$1")" = "$2"; }
gone() { ok test ! -e "$W/$1"; }
rel() { mkdir -p "$PHOTO_CHIHAB_BASE/$1/_next/static" "$PHOTO_CHIHAB_BASE/$1/_img"; (cd "$PHOTO_CHIHAB_BASE/$1"; echo "$1" > index.html; echo "$1" > .htaccess; echo "$1" > "_img/$1.webp"; echo "$1" > "_next/static/$1.js"; mkdir "only-$1"; echo "$1" > "only-$1/p.txt"); }
others() { has .well-known/x cert; has other.txt other; ok test -d "$W/cgi-bin"; }

rel a; bash "$S" "$W" activate a; has index.html a; has .htaccess a; others
bash "$S" "$W" rollback a; gone index.html; gone _next; has .htaccess theirs; others
bash "$S" "$W" activate a
rel b; bash "$S" "$W" activate b; has index.html b; gone only-a; gone _img/a.webp; has _next/static/a.js a; others
bash "$S" "$W" rollback zzz; has index.html b
bash "$S" "$W" rollback b; has index.html a; has only-a/p.txt a; gone only-b; others
bash "$S" "$W" rollback b; has index.html a
mkdir "$PHOTO_CHIHAB_BASE/bad"; if bash "$S" "$W" activate bad 2>/dev/null; then echo "FAILED: incomplete release accepted"; exit 1; fi; has index.html a
for i in c d e f g h; do rel $i; bash "$S" "$W" activate $i; done; has index.html h; others
ok test "$(ls -1d "$PHOTO_CHIHAB_BASE"/*/ | grep -vc original)" -le 6; ok test -d "$PHOTO_CHIHAB_BASE/g"
mkdir "$T/site2"; echo x > "$T/site2/index.php"; mkdir "$T/rel2"; cp -R "$T/rel/h" "$T/rel2/h"
if PHOTO_CHIHAB_BASE="$T/rel2" bash "$S" "$T/site2" activate h 2>/dev/null; then echo "FAILED: existing site accepted"; exit 1; fi
ok test "$(ls -A "$T/site2")" = index.php
echo "deploy-remote: all checks passed"
