# ---- Stage 1: fetch and vendor Blockly ----
FROM node:22-alpine AS build
WORKDIR /app

# Networks that intercept TLS (common on corporate / offline setups) present a
# custom root CA. Without trusting it, `npm install` fails with
# UNABLE_TO_GET_ISSUER_CERT_LOCALLY. Drop your proxy's root CA (PEM, named
# *.crt) into ./certs and it is added to the trust store here. The directory
# ships empty (.gitkeep only), so this is a no-op when no custom CA is needed.
COPY certs/ /usr/local/share/ca-certificates/
RUN update-ca-certificates 2>/dev/null || true
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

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
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
WORKDIR /usr/share/nginx/html
COPY index.html styles.css renderer.js ./
COPY src ./src
COPY --from=build /app/vendor ./vendor
EXPOSE 8080
