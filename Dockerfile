# syntax=docker/dockerfile:1

# Fluxus ships as one self-contained HTML file, so the image is: build the file,
# hand it to nginx, stop. Nothing runs in the container except the web server —
# no Node at runtime, no API, no database.

# ---- build: src/ -> dist/index.html -----------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

# Locked install first, so source edits do not re-download the toolchain.
# --include=dev: vite is a devDependency, and some CI builders export NODE_ENV=production,
# which would otherwise skip it and leave the build with nothing to run.
COPY package.json package-lock.json ./
RUN npm ci --include=dev --no-audit --no-fund

COPY vite.config.mjs ./
COPY scripts ./scripts
COPY src ./src

# The build inlines the CSS and the JS by hand and then validates the result
# (payload present, nothing pointing at /assets/, app script not in <head>).
# If it fails, the image build fails — a half-inlined file never ships.
RUN npm run build && test -s dist/index.html

# ---- serve -------------------------------------------------------------------
# Unprivileged nginx: runs as uid 101 and listens on 8080, which is what
# Northflank expects. PORT is written into the config at start, so the same
# image also works if the platform hands out a different one.
FROM nginxinc/nginx-unprivileged:1.27-alpine

ENV PORT=8080
# Base url of a TypeType server, e.g. https://watch.example.com/api. Empty keeps
# /api unmapped, which is what tells the app to stay on embeds.
ENV TT_API=

COPY --from=build /app/dist/index.html /usr/share/nginx/html/index.html
# Typetype's frontend, vendored at vendor/typetype.html rather than fetched at run
# time: it is the client half of the YouTube tab's build mode, and a deploy should
# not change shape because a CDN moved. Served to the tab as /tt.html when TT_API
# names a server, 404 otherwise.
COPY --chmod=0644 vendor/typetype.html /usr/share/nginx/html/tt.html
COPY --chmod=0755 docker/entrypoint.sh /docker-entrypoint.d/40-fluxus.sh
# --chmod because the build context is not always world-readable and the server
# runs as uid 101. conf.d is writable by that user, so the rendered copy lands
# beside the stock one, which we replace.
COPY --chmod=0644 docker/nginx.conf.template /etc/nginx/fluxus.conf

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/" > /dev/null || exit 1
