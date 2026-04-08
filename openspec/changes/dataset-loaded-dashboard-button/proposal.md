## Why

After dataset loading completes, the transition to the "Begin Mission" success state is abrupt — the load controls instantly swap to the success view. The user wants the dashboard navigation button to visually "pop up" with an entrance animation, making the moment feel rewarding and drawing clear attention to the next action.

## What Changes

- Add a pop-up entrance animation (scale + fade) to the `dataset-success` container that plays when datasets finish loading
- Make the "Begin Mission" button animate in with a slight delay after the success message appears, creating a sequenced reveal effect
- Add CSS keyframe animations for the pop-up effect on the success state elements

## Capabilities

### New Capabilities
- `post-load-popup-animation`: CSS entrance animations for the dataset success state — the success icon, message, and "Begin Mission" button animate in with a scale/fade pop-up effect when datasets finish loading

### Modified Capabilities
- `post-load-navigation`: The success state now uses animated entrance rather than instant swap — same behavior, enhanced presentation

## Impact

- **Frontend only**: `ConnectPage.tsx` — add animation CSS classes to success state elements
- **CSS**: Add `@keyframes` for pop-up entrance animation in the app's stylesheet
- No backend changes, no API changes, no new dependencies
