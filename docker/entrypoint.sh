#!/bin/sh
# Renders the server config at start. Everything that differs between deploys
# comes from the environment:
#
#   $PORT    port to listen on
#   $TT_URL  address of a TypeType instance (github.com/TypeType-Video/TypeType).
#            It is published to the app at /tt-config.json, so the YouTube tab
#            opens on it instead of asking. Nothing is proxied: that app is served
#            from its own origin, by its own stack.
set -eu

PORT="${PORT:-8080}"
TT_URL="${TT_URL:-}"
TT_URL="${TT_URL%/}"

awk -v port="$PORT" '
  { gsub(/__PORT__/, port); print }
' /etc/nginx/fluxus.conf > /etc/nginx/conf.d/default.conf

quote() { if [ -n "$1" ]; then printf '"%s"' "$1"; else printf 'null'; fi; }
# /tmp because the served directory is root-owned in the image and the server runs
# as uid 101; nginx aliases this path.
printf '{"instance":%s}\n' "$(quote "$TT_URL")" > /tmp/tt-config.json

if [ -n "$TT_URL" ]; then
  echo "fluxus: youtube tab opens on $TT_URL"
else
  echo "fluxus: no TT_URL, youtube tab offers the project and asks for a server"
fi
