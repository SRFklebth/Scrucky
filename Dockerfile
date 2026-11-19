# ---- Stage 1: fetch and vendor Blockly ----
FROM node:22-alpine AS build
WORKDIR /app

# Networks that intercept TLS (common on corporate / offline setups) present a
# custom root CA. Without trusting it, `npm install` fails with
# UNABLE_TO_GET_ISSUER_CERT_LOCALLY. Drop your proxy's root CA (PEM, named
# *.crt) into ./certs; every *.crt there is concatenated into one bundle and
# node/npm are pointed straight at it via NODE_EXTRA_CA_CERTS. We don't rely on
# update-ca-certificates — the slim node:alpine image doesn't ship it. The
# directory ships empty (.gitkeep only), so this is a no-op when no CA is needed.
COPY certs/ /tmp/scrucky-certs/
RUN : > /tmp/extra-ca.pem \
 && cat /tmp/scrucky-certs/*.crt >> /tmp/extra-ca.pem 2>/dev/null || true
ENV NODE_EXTRA_CA_CERTS=/tmp/extra-ca.pem

# Escape hatch for a trusted internal build when you cannot supply the CA above:
#   docker build --build-arg NPM_STRICT_SSL=false ...
# Keep it 'true' whenever possible — 'false' disables npm's TLS verification.
ARG NPM_STRICT_SSL=true

COPY package.json ./
RUN npm config set strict-ssl "$NPM_STRICT_SSL" && npm install --omit=dev --no-audit --no-fund
COPY scripts ./scripts
RUN node scripts/vendor-blockly.mjs

# ---- Stage 2: static runtime ----
# Unprivileged nginx: runs as a non-root user and listens on 8080.
# `stable-alpine` tracks nginx's current stable line, so a rebuild with
# `docker compose build --pull` picks up security fixes.
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Two static sites under one server:
#   /scrucky/  -> the block editor
#   /doc/      -> the DuckyScript reference (doc/ in this repo)
# The editor uses only relative asset paths, so it works from a sub-path as-is.
WORKDIR /usr/share/nginx/html
COPY index.html styles.css renderer.js ./scrucky/
COPY src ./scrucky/src
COPY --from=build /app/vendor ./scrucky/vendor
COPY doc ./doc
EXPOSE 8080
