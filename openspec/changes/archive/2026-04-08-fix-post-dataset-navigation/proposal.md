## Why

After connecting to Exasol and successfully loading the dataset, users cannot find a way to navigate to the Dashboard. The "Begin Mission" button only appears conditionally when `datasetsLoaded` is true, but it renders inline next to the "Reload Datasets" button with no visual emphasis — making it easy to miss. There is no automatic navigation, no success animation, and no other obvious path forward. Users get stuck on the Connect page.

## What Changes

- Add a prominent success state after dataset loading completes — a visible transition that signals "you're ready, move forward"
- Auto-navigate to the Dashboard after a brief delay once datasets are confirmed loaded, so users don't need to find a button
- Make the "Begin Mission" button visually dominant (larger, animated glow) as a fallback for users who dismiss or interrupt the auto-nav
- Add a loading/success animation during the dataset load → ready transition to provide clear feedback

## Capabilities

### New Capabilities
- `post-load-navigation`: Handles the transition from successful dataset loading to the Dashboard page — includes auto-navigation with delay, a success state UI, and a prominent manual "Begin Mission" button as fallback.

### Modified Capabilities

## Impact

- `frontend/src/pages/ConnectPage.tsx` — Primary change: restructure post-load UI, add auto-navigate logic, enhance button visibility
- `frontend/src/theme/space.css` — Add styles for success animation, glowing button, and transition state
- No backend changes required — the API already returns correct `loaded: true` status
- No breaking changes to routing or state management
