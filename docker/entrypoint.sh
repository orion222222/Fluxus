#!/bin/sh
# Renders the server config at start. Everything that differs between deploys
# comes from the environment:
#
#   $PORT    port to listen on
#   $TT_API  base url of a TypeType server. Set: /api is proxied to it, /tt.html
#            serves the build itself, and unknown paths fall back to the build so
#            its path routes (/search, /watch) work inside the frame. Unset: no
#            /api at all and the app stays on embeds.
set -eu

PORT="${PORT:-8080}"
TT_API="${TT_API:-}"
TT_API="${TT_API%/}"

# Without an upstream /api must 404, not fall through to index.html: a 200 with
# an html body would tell the app an API exists and send it down the build path.
api_block="    location /api/ {
        return 404;
    }

    # Same reasoning for the build: a catch-all would answer /tt.html with the app
    # itself, and the tab would frame Fluxus inside Fluxus.
    location = /tt.html {
        return 404;
    }"
fallback="/index.html"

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

    # The build is one html file and jsDelivr serves .html as text/plain with
    # nosniff, so the type is replaced here. Served from this origin because the
    # build needs a real URL: injected as srcdoc its router dies on the first
    # path route with \"Invalid URL\".
    location = /tt.html {
        proxy_pass https://cdn.jsdelivr.net/gh/orion222222/typer1@main/typetype.html;
        proxy_set_header Accept-Encoding \"\";
        proxy_ssl_server_name on;
        proxy_hide_header Content-Type;
        proxy_hide_header X-Content-Type-Options;
        add_header Content-Type text/html always;
        add_header Cache-Control \"public, max-age=600\" always;
    }"
  fallback="/tt.html"
fi

awk -v block="$api_block" -v fallback="$fallback" -v port="$PORT" '
  /__TT_API_LOCATION__/ { if (block != "") print block; next }
  { gsub(/__TT_FALLBACK__/, fallback); gsub(/__PORT__/, port); print }
' /etc/nginx/fluxus.conf > /etc/nginx/conf.d/default.conf

if [ -n "$TT_API" ]; then
  echo "fluxus: /api -> $TT_API, build served at /tt.html"
else
  echo "fluxus: no TT_API, /api unmapped (youtube tab stays on embeds)"
fi
