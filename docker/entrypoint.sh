#!/bin/sh
# Renders the server config at start. Everything that differs between deploys
# comes from the environment:
#
#   $PORT    port to listen on
#   $TT_API  base url of a TypeType server, including /api. Set: /api is proxied
#            to it, /tt.html serves the vendored bundle, unknown paths fall back
#            to the bundle so its own routes (/search, /watch) resolve, and its
#            artwork is fetched from the same server. Unset: none of that exists
#            and the app stays on embeds.
set -eu

PORT="${PORT:-8080}"
TT_API="${TT_API:-}"
TT_API="${TT_API%/}"
# Every server this app talks to keeps its api under /api, and a bare origin is the
# url people paste. Accept both rather than proxying /api/health to the server's /health.
case "$TT_API" in
  '') ;;
  */api) ;;
  *) TT_API="$TT_API/api" ;;
esac
ttOrigin="${TT_API%/api}"
ttHost="$(printf '%s' "$ttOrigin" | sed 's|^https\?://||')"

# A path carrying a file extension is never one of the bundle's routes, so it must
# not reach the page fallback: /reactions/*.webp would otherwise answer with 15 MB
# of html and the browser would call it a broken image.
assets="    location ~* \.(webp|png|jpe?g|gif|svg|ico|css|js|mjs|json|woff2?|ttf|map|txt|xml|webmanifest)\$ {
        try_files \$uri =404;
    }"

if [ -n "$TT_API" ]; then
  api_block="    location /api/ {
        proxy_pass $TT_API/;
        proxy_http_version 1.1;
        proxy_set_header Host \$proxy_host;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \"upgrade\";
        proxy_ssl_server_name on;
        proxy_read_timeout 300s;
        proxy_buffering off;
    }

    # The bundle keeps its own artwork beside itself (/reactions/*.webp), so serve
    # it from the same server as the api rather than as a broken image. A variable
    # proxy_pass needs a resolver; Docker's is 127.0.0.11.
    location ~* \.(webp|png|jpe?g|gif|svg|ico)\$ {
        resolver 127.0.0.11 ipv6=off valid=10s;
        proxy_pass $ttOrigin\$request_uri;
        proxy_set_header Host $ttHost;
        proxy_ssl_server_name on;
    }"
  fallback="/tt.html"
else
  # Unmapped, these must 404 rather than fall through to index.html: a 200 with the
  # app's own html would tell the tab an api exists and send it down the build path.
  api_block="    location /api/ {
        return 404;
    }

    location = /tt.html {
        return 404;
    }

$assets"
  fallback="/index.html"
fi

awk -v block="$api_block" -v fallback="$fallback" -v port="$PORT" '
  /__TT_API_LOCATION__/ { if (block != "") print block; next }
  { gsub(/__TT_FALLBACK__/, fallback); gsub(/__PORT__/, port); print }
' /etc/nginx/fluxus.conf > /etc/nginx/conf.d/default.conf

# The tab cannot read the environment, and a deploy that points at a server which
# does not answer must say so on screen instead of quietly falling back to embeds.
quote() { if [ -n "$1" ]; then printf '"%s"' "$1"; else printf 'null'; fi; }
# /tmp because the served directory is root-owned in the image and the server runs
# as uid 101; nginx aliases this path below.
printf '{"api":%s,"origin":%s}\n' "$(quote "$TT_API")" "$(quote "$ttOrigin")" \
  > /tmp/tt-config.json

if [ -n "$TT_API" ]; then
  echo "fluxus: /api -> $TT_API, bundle and artwork served from $ttOrigin"
else
  echo "fluxus: no TT_API, /api unmapped (youtube tab stays on embeds)"
fi
