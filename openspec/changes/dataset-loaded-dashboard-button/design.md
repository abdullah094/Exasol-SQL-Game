## Context

The ConnectPage currently transitions from dataset-loading controls to a success state by conditionally rendering based on `datasetsLoaded`. The swap is instant — the load section disappears and the success section appears in the same render frame. The success state already has a `glow-pulse` animation on the button border and a `fade-pulse` on the countdown text, but no entrance animation on the container or its children.

The user wants the success state to "pop up" — an animated entrance that makes the moment feel like a reward.

## Goals / Non-Goals

**Goals:**
- Add a pop-up entrance animation (scale from small + fade in) to the `.dataset-success` container
- Sequence child elements: icon first, then message, then button — each with a staggered delay
- Keep it CSS-only (no new JS dependencies or animation libraries)

**Non-Goals:**
- Changing the auto-navigate countdown logic or timing
- Adding confetti, particles, or other heavy visual effects
- Modifying any backend behavior

## Decisions

**1. CSS keyframes + animation on mount (no JS animation library)**

Use a `@keyframes popUp` animation applied to `.dataset-success` and its children. Since React re-renders the success block when `datasetsLoaded` flips to `true`, the animation plays naturally on mount — no need for `useEffect`, `framer-motion`, or any library.

*Alternative considered:* Framer Motion `AnimatePresence` — rejected because adding a dependency for one animation is overkill. CSS animations are sufficient.

**2. Staggered child animations via `animation-delay`**

Apply the same `popUp` keyframe to `.dataset-success-icon`, `.dataset-success-message`, and `.btn-success-glow` with increasing delays (0ms, 150ms, 300ms). Use `animation-fill-mode: backwards` so elements start invisible before their delay fires.

*Alternative considered:* Animating only the container — rejected because staggered children create a more polished sequence.

**3. Scale + opacity for the pop-up effect**

The `popUp` keyframe goes from `opacity: 0; transform: scale(0.8)` to `opacity: 1; transform: scale(1)`. Duration: 400ms with `ease-out` easing. This is subtle enough to feel smooth without being distracting.

## Risks / Trade-offs

- **[Reduced motion preference]** → Wrap animation in `@media (prefers-reduced-motion: no-preference)` so users with motion sensitivity see the instant swap as before.
- **[Animation conflicts with existing glow-pulse]** → The `popUp` animation is a one-shot (`animation-iteration-count: 1`) that completes before the infinite `glow-pulse` takes over on `.btn-success-glow`. No conflict since they're sequenced.
