## Context

The app connects to Exasol via PyExasol. When `use_tls=True`, the backend sets `encryption=True` and `websocket_sni=host`. If a cert file is uploaded, it's written to a temp file and passed as `encryption_options.ssl_cert`. Without a cert, PyExasol uses the system's default SSL context, which attempts to verify the server certificate. This fails for self-signed or internally-issued certs that aren't in the system CA store.

Other database clients solve this by offering a "skip verification" toggle that connects with encryption but sets `ssl.CERT_NONE` on the SSL context, bypassing certificate validation entirely.

## Goals / Non-Goals

**Goals:**
- Allow users to connect with TLS encryption without providing or verifying a certificate
- Keep the existing flows (no TLS, TLS + cert) working unchanged
- Clear UI that communicates what "skip verification" means

**Non-Goals:**
- Custom CA bundle support (users who need proper verification can upload the cert as today)
- Mutual TLS / client certificate authentication
- Persisting connection preferences across sessions

## Decisions

### 1. Use PyExasol's `encryption_options` with `CERT_NONE`

When `skip_tls_verify=True`, pass:
```python
encryption_options = {"cert_reqs": ssl.CERT_NONE}
```

This uses Python's `ssl` module constant, which PyExasol forwards to the underlying websocket SSL context. This is the same approach used by DBeaver/DbVisualizer for Exasol connections.

**Alternative considered**: Setting `PYTHONHTTPSVERIFY=0` env var — rejected because it's process-global and affects all HTTPS connections.

### 2. New form field `skip_tls_verify: bool = Form(False)`

A simple boolean field in the `/api/connect` endpoint. Only meaningful when `use_tls=True`. The backend ignores it when TLS is off.

### 3. UI: Checkbox below TLS toggle, hide cert upload when skipping

When "Skip certificate verification" is checked:
- The certificate upload field is hidden (not needed)
- A brief warning is shown: connection is encrypted but the server identity is not verified

When unchecked, the existing cert upload field remains visible and optional.

## Risks / Trade-offs

- **[Security]** Skipping cert verification makes the connection vulnerable to MITM attacks → Mitigated by showing a clear warning in the UI. This is standard practice for development/internal Exasol instances.
- **[User confusion]** Users may not understand the difference between encryption and verification → Mitigated by tooltip/helper text explaining that data is still encrypted in transit.
