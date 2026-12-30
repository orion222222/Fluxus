#!/bin/sh
# Renders the server config at start. Everything that differs between deploys
# comes from the environment:
#
#   $PORT    port to listen on
#   $TT_URL  address of a TypeType instance (github.com/TypeType-Video/TypeType).
#            It is published to the app at /tt-config.json, so the YouTube tab
#            opens on it instead of asking, and its API is proxied under /api so the
#            self-hosted client at /typetype.svg can search and play.
set -eu

PORT="${PORT:-8080}"
TT_URL="${TT_URL:-}"
TT_URL="${TT_URL%/}"

awk -v port="$PORT" '
  { gsub(/__PORT__/, port); print }
' /etc/nginx/fluxus.conf > /etc/nginx/conf.d/default.conf

# The client runs on this origin, so it asks for /api here, and every feature goes
# through that prefix: search, thumbnails (/api/proxy?url=...), stream resolution,
# and the text/event-stream at /api/server/events. Buffering stays off and the read
# timeout long, because that stream is meant to stay open.
API_INC=/etc/nginx/conf.d/fluxus-api.inc

api_common() {
  cat <<'EOF'
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_ssl_server_name on;
    proxy_buffering off;
    proxy_cache off;
    proxy_read_timeout 1h;
    proxy_send_timeout 1h;
    client_max_body_size 64m;
EOF
}

case "$TT_URL" in
  http://* | https://*)
    scheme="${TT_URL%%://*}"
    rest="${TT_URL#*://}"
    host="${rest%%/*}"
    base=""
    case "$rest" in */*) base="/${rest#*/}" ;; esac
    api="$scheme://$host$base/api"
    {
      printf 'location = /api {\n    proxy_pass %s;\n    proxy_ssl_name %s;\n%s}\n' \
        "$api" "$host" "$(api_common)"
      printf 'location /api/ {\n    proxy_pass %s/;\n    proxy_ssl_name %s;\n%s}\n' \
        "$api" "$host" "$(api_common)"
    } > "$API_INC"
    echo "fluxus: /api is proxied to $api"
    ;;
  *)
    # No server named: answer the client's API calls with something it can show,
    # rather than the page, which it would fail to parse.
    printf 'location ^~ /api {\n    default_type application/json;\n    return 503 %s;\n}\n' \
      "'{\"error\":\"no TypeType server is configured for this deploy\"}'" > "$API_INC"
    echo "fluxus: no TT_URL, /api answers 503 and the client stays a shell"
    ;;
esac

quote() { if [ -n "$1" ]; then printf '"%s"' "$1"; else printf 'null'; fi; }
# /tmp because the served directory is root-owned in the image and the server runs
# as uid 101; nginx aliases this path.
printf '{"instance":%s}\n' "$(quote "$TT_URL")" > /tmp/tt-config.json

if [ -n "$TT_URL" ]; then
  echo "fluxus: youtube tab opens on $TT_URL"
else
  echo "fluxus: no TT_URL, youtube tab offers the project and asks for a server"
fi
