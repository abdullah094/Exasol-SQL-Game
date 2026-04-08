## ADDED Requirements

### Requirement: Pop-up entrance animation on dataset success state
The `.dataset-success` container SHALL animate into view with a scale + fade pop-up effect when `datasetsLoaded` transitions to `true`. The animation SHALL use `transform: scale(0.8)` → `scale(1)` and `opacity: 0` → `1` over 400ms with `ease-out` easing.

#### Scenario: Datasets finish loading successfully
- **WHEN** `datasetsLoaded` becomes `true` and the success state renders
- **THEN** the `.dataset-success` container SHALL animate in with the `popUp` keyframe animation

#### Scenario: Datasets already loaded on connect
- **WHEN** user connects and datasets are already loaded (status check returns `loaded: true`)
- **THEN** the same pop-up entrance animation SHALL play on the success state

### Requirement: Staggered child element animation
The success state child elements SHALL animate in with staggered delays: the checkmark icon at 0ms, the success message at 150ms, and the "Begin Mission" button at 300ms. Each child SHALL use the same `popUp` keyframe with `animation-fill-mode: backwards` to remain invisible until its delay fires.

#### Scenario: Success state renders after dataset load
- **WHEN** the `.dataset-success` container animates in
- **THEN** `.dataset-success-icon` SHALL animate with 0ms delay, `.dataset-success-message` SHALL animate with 150ms delay, and `.btn-success-glow` SHALL animate with 300ms delay

### Requirement: Respect reduced motion preference
The pop-up animations SHALL only play when the user has not enabled a reduced-motion preference. The animations SHALL be wrapped in `@media (prefers-reduced-motion: no-preference)`.

#### Scenario: User has prefers-reduced-motion enabled
- **WHEN** the OS or browser has `prefers-reduced-motion: reduce` active
- **THEN** the success state SHALL appear instantly without any animation (current behavior)

#### Scenario: User has no motion preference set
- **WHEN** no reduced-motion preference is active
- **THEN** the full pop-up entrance animation with staggered delays SHALL play
