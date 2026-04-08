## Why

Many Exasol instances require TLS-encrypted connections but do not need clients to provide or validate a specific TLS certificate. The current connection flow ties TLS encryption to an optional certificate upload, but when connecting to databases with self-signed or internally-issued certificates, users must either supply the exact cert file or the connection fails with an SSL verification error. Other Exasol clients (e.g., DbVisualizer, DBeaver) allow connecting with TLS enabled but certificate verification disabled. We should support the same pattern.

## What Changes

- Add a **"Skip certificate verification"** option to the connection form that appears when TLS is enabled. This lets users connect with encryption but without validating the server's certificate.
- Update the backend `ConnectionManager.connect()` to pass `ssl.CERT_NONE` via PyExasol's `encryption_options` when certificate verification is skipped.
- When "Skip certificate verification" is checked, hide the certificate upload field since it's not needed.

## Capabilities

### New Capabilities
- `tls-no-verify`: Allow TLS-encrypted connections without certificate verification or a certificate file

### Modified Capabilities

## Impact

- **Backend**: `backend/services/db.py` — new `skip_tls_verify` parameter in `connect()`, conditional `encryption_options` setup
- **Backend**: `backend/routers/connection.py` — new `skip_tls_verify` form field
- **Frontend**: `ConnectPage.tsx` — new checkbox, conditional visibility of cert upload
- **No breaking changes** — existing connections with or without a cert file continue to work identically
