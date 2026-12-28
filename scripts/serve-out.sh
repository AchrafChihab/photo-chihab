#!/bin/sh
# Serves the built site (out/) with Apache, so public/.htaccess is tested before it reaches the hosting.
set -eu
cd "$(dirname "$0")/.."
[ -f out/index.html ] || { echo "Run 'npm run build' first." >&2; exit 1; }
# A copy, because macOS does not let its own Apache read the Desktop folder.
RUN="$(mktemp -d)"
cp -R out "$RUN/site"
cp tests/httpd.conf "$RUN/"
export RUN ROOT="$RUN/site" PORT="${PORT:-3110}"
if [ -d /usr/lib/apache2/modules ]; then export MODULES=/usr/lib/apache2/modules MIME=/etc/mime.types; HTTPD=/usr/sbin/apache2
else export MODULES=/usr/libexec/apache2 MIME=/etc/apache2/mime.types; HTTPD=/usr/sbin/httpd; fi
echo "http://localhost:$PORT"
exec "$HTTPD" -f "$RUN/httpd.conf" -DFOREGROUND
