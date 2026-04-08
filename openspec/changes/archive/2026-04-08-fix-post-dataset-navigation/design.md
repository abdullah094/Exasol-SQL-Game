## Context

The Exasol Space Explorer app has a three-page flow: ConnectPage → DashboardPage → ChallengePage. After connecting and loading datasets on ConnectPage, the only way to reach DashboardPage is a "Begin Mission" button that conditionally renders when `datasetsLoaded === true`. This button sits inline next to "Reload Datasets" with identical sizing, making it easy to overlook. Users report being stuck after a successful dataset load with no visible path forward.

Current flow in `ConnectPage.tsx`:
1. User connects → success banner appears, dataset section renders
2. User clicks "Load Datasets" → tables load, status grid updates
3. "Begin Mission" button appears next to "Reload Datasets" (same row, no emphasis)
4. User must find and click "Begin Mission" to proceed

The navbar logo also links to `/dashboard` when connected, but this is not discoverable.

## Goals / Non-Goals

**Goals:**
- Make the post-load transition to Dashboard unmissable — users should never get stuck
- Provide clear visual feedback that loading is complete and they're ready to proceed
- Auto-navigate to Dashboard after dataset load as the primary path forward
- Keep a prominent manual button as fallback

**Non-Goals:**
- Changing the routing structure or adding new routes
- Modifying the backend dataset loading API
- Adding a stepper/wizard UI to the connect flow
- Changing how dataset loading works internally

## Decisions

### 1. Auto-navigate after successful load
After `handleLoadDatasets` confirms `ds.loaded === true`, start a 2-second countdown then navigate to `/dashboard`. Display a countdown message ("Launching in 2...") so the transition isn't jarring.

**Why over alternatives:**
- *Just making the button bigger* — still relies on the user scanning the page and finding it. Doesn't solve the core discoverability problem.
- *Immediate redirect* — too abrupt; user doesn't see confirmation that loading succeeded.
- *Modal dialog* — overkill for a single action; adds unnecessary interaction.

### 2. Success state replaces the load controls
Once datasets are confirmed loaded, replace the "Load Datasets" button area with a success state: checkmark icon, "Mission data loaded!" message, and a large glowing "Begin Mission" button. This eliminates the visual competition between "Reload Datasets" and "Begin Mission".

**Why:** The current layout puts a secondary action (reload) at the same visual weight as the primary action (proceed). The success state makes it clear the load phase is done.

### 3. Keep implementation within ConnectPage only
All changes are scoped to `ConnectPage.tsx` and `space.css`. No changes to the store, router, or other components.

**Why:** The bug is purely a UI/UX issue on a single page. The state management and routing already work correctly.

## Risks / Trade-offs

- **[Auto-nav interrupts user reading]** → The 2-second delay gives time to see the success state. The user can click "Begin Mission" immediately to skip the wait, or click "Reload Datasets" (moved to a text link) to cancel auto-nav and reload.
- **[Datasets load with errors]** → If `ds.loaded` is false after loading (partial failure), do NOT auto-navigate. Show the error state and keep the manual flow. Auto-nav only triggers on confirmed `loaded === true`.
- **[User refreshes mid-countdown]** → No problem: on reconnect, `handleConnect` checks dataset status. If already loaded, the success state renders immediately with auto-nav.
