## 1. Backend — Connection Manager

- [x] 1.1 Add `skip_tls_verify: bool = False` parameter to `ConnectionManager.connect()` in `backend/services/db.py`
- [x] 1.2 When `use_tls=True` and `skip_tls_verify=True`, set `encryption_options = {"cert_reqs": ssl.CERT_NONE}` (import `ssl` module)
- [x] 1.3 When `skip_tls_verify=True`, skip writing the cert temp file even if `tls_cert_bytes` is provided

## 2. Backend — API Endpoint

- [x] 2.1 Add `skip_tls_verify: bool = Form(False)` parameter to the `/api/connect` endpoint in `backend/routers/connection.py`
- [x] 2.2 Pass `skip_tls_verify` through to `connection_manager.connect()`

## 3. Frontend — Connect Page UI

- [x] 3.1 Add `skipTlsVerify` state variable to `ConnectPage.tsx`
- [x] 3.2 Add "Skip certificate verification" checkbox, visible only when TLS is enabled
- [x] 3.3 Hide the certificate upload field when `skipTlsVerify` is checked
- [x] 3.4 Add a warning message when `skipTlsVerify` is checked (encrypted but server identity not verified)
- [x] 3.5 Append `skip_tls_verify` to the FormData in `handleConnect` when TLS is enabled and skip is checked

## 4. Verification

- [x] 4.1 Test: connect with TLS + skip verification to an Exasol instance with a self-signed cert
- [x] 4.2 Test: connect with TLS + cert upload still works as before
- [x] 4.3 Test: connect without TLS still works as before
