## 1. CSS Animations

- [x] 1.1 Add `@keyframes popUp` animation (scale 0.8→1, opacity 0→1, 400ms ease-out) to `frontend/src/theme/space.css`
- [x] 1.2 Apply `popUp` animation to `.dataset-success` container
- [x] 1.3 Add staggered `animation-delay` to child elements: `.dataset-success-icon` (0ms), `.dataset-success-message` (150ms), `.btn-success-glow` (300ms) with `animation-fill-mode: backwards`
- [x] 1.4 Wrap all pop-up animations in `@media (prefers-reduced-motion: no-preference)` media query

## 2. Verification

- [x] 2.1 Manually test: connect to DB, load datasets, confirm pop-up animation plays on success state
- [x] 2.2 Verify existing glow-pulse animation on "Begin Mission" button still works after pop-up completes
- [x] 2.3 Verify auto-navigate countdown still fires correctly after animation
