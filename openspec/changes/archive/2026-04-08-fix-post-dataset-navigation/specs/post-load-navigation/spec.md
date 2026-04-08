## ADDED Requirements

### Requirement: Auto-navigate to Dashboard after successful dataset load
The system SHALL automatically navigate the user to `/dashboard` within 2 seconds after dataset loading completes with `loaded === true`. A visible countdown message SHALL be displayed during the delay.

#### Scenario: Datasets load successfully
- **WHEN** `handleLoadDatasets` completes and `getDatasetStatus` returns `loaded: true`
- **THEN** a success message ("Mission data loaded!") SHALL appear, a countdown ("Launching in 2...1...") SHALL display, and navigation to `/dashboard` SHALL occur after the countdown

#### Scenario: Datasets already loaded on connect
- **WHEN** user connects and `getDatasetStatus` returns `loaded: true` during `handleConnect`
- **THEN** the success state with auto-navigate countdown SHALL display immediately (skipping the "Load Datasets" step)

#### Scenario: User clicks Begin Mission during countdown
- **WHEN** the countdown is active and user clicks "Begin Mission"
- **THEN** navigation to `/dashboard` SHALL occur immediately, cancelling the remaining countdown

### Requirement: Success state replaces load controls
The system SHALL replace the dataset loading controls with a success state when `datasetsLoaded === true`. The success state SHALL include a checkmark indicator, a success message, and a prominent "Begin Mission" button.

#### Scenario: Datasets confirmed loaded
- **WHEN** `datasetsLoaded` becomes `true`
- **THEN** the "Load Datasets" / "Reload Datasets" button SHALL be replaced by a success state containing a checkmark, "Mission data loaded!" text, and a large "Begin Mission" button with a glowing green animation

#### Scenario: User wants to reload datasets
- **WHEN** the success state is displayed
- **THEN** a secondary "Reload Datasets" text link SHALL remain available below the primary "Begin Mission" button

### Requirement: No auto-navigate on partial load failure
The system SHALL NOT auto-navigate when dataset loading completes with errors or when `loaded` is `false`. The manual load flow SHALL remain active.

#### Scenario: Load completes with errors
- **WHEN** `handleLoadDatasets` completes but `getDatasetStatus` returns `loaded: false`
- **THEN** error messages SHALL display, the "Load Datasets" button SHALL remain active, and no auto-navigation SHALL occur

#### Scenario: Load throws an exception
- **WHEN** `handleLoadDatasets` throws an error
- **THEN** the error message SHALL display and the user SHALL remain on the current page with the "Load Datasets" button available
