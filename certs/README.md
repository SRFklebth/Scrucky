# certs/

Drop your network's TLS-intercepting **root CA** here as a PEM file ending in
`.crt` (e.g. `proxy-ca.crt`) if `npm install` fails during the Docker build with
`UNABLE_TO_GET_ISSUER_CERT_LOCALLY`.

The Dockerfile copies this directory into the build image's trust store and runs
`update-ca-certificates`, so npm (via `NODE_EXTRA_CA_CERTS`) will trust your proxy.

Leave it empty (just `.gitkeep`) if your build network doesn't intercept TLS.

Getting the CA: export it from your browser/OS trust store, or on Linux it's
often under `/etc/ssl/certs/` or `/usr/local/share/ca-certificates/`. Do **not**
commit a private key here — only the public CA certificate.
