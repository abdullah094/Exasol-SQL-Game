## ADDED Requirements

### Requirement: Skip TLS certificate verification on connect
The system SHALL allow users to connect with TLS encryption enabled but certificate verification disabled. When `skip_tls_verify` is true and `use_tls` is true, the backend MUST establish an encrypted connection using `ssl.CERT_NONE` so that the server's certificate is not validated.

#### Scenario: Connect with TLS and skip verification, no cert provided
- **WHEN** user enables TLS, checks "Skip certificate verification", and does not upload a certificate
- **THEN** the backend connects with `encryption=True` and `encryption_options={"cert_reqs": ssl.CERT_NONE}`, and the connection succeeds even if the server uses a self-signed certificate

#### Scenario: Skip verification flag ignored when TLS is off
- **WHEN** user does not enable TLS but `skip_tls_verify` is true
- **THEN** the backend connects without encryption and ignores the `skip_tls_verify` flag

#### Scenario: TLS with cert still works unchanged
- **WHEN** user enables TLS, does not skip verification, and uploads a certificate file
- **THEN** the backend connects with `encryption=True` and `encryption_options={"ssl_cert": <path>}` as before

### Requirement: UI shows skip verification option when TLS is enabled
The frontend SHALL display a "Skip certificate verification" checkbox when the TLS toggle is on. When the skip checkbox is checked, the certificate upload field MUST be hidden.

#### Scenario: TLS enabled shows skip checkbox
- **WHEN** user toggles TLS on
- **THEN** a "Skip certificate verification" checkbox appears below the TLS toggle

#### Scenario: Skip checked hides cert upload
- **WHEN** user checks "Skip certificate verification"
- **THEN** the certificate upload field is hidden

#### Scenario: Skip unchecked shows cert upload
- **WHEN** user unchecks "Skip certificate verification"
- **THEN** the certificate upload field is visible again

### Requirement: Security warning when skipping verification
The frontend SHALL display a warning message when "Skip certificate verification" is checked, informing the user that the connection is encrypted but the server identity is not verified.

#### Scenario: Warning shown when skip is checked
- **WHEN** user checks "Skip certificate verification"
- **THEN** a warning message is displayed: the connection will be encrypted but the server's identity will not be verified
