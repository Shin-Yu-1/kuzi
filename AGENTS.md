# AGENTS.md

## Project UI Rules
- Use design tokens from `src/styles/tokens.css` for all new styles.
- Avoid hard-coded colors, spacing, radius, and shadows unless explicitly justified.
- Prefer reusable UI components and layout primitives before adding page-local styles.
- Keep interaction targets at least 44px height for touch accessibility.
- Keep focus styles visible and consistent (`:focus-visible` in base styles).
- Respect reduced motion preferences (`prefers-reduced-motion`).

## Architecture Rules
- Do not change business logic, routing semantics, or data flow for visual tasks.
- Preserve existing animations and interaction behavior; style-only changes are preferred.
- Extend existing components (`Button`, `Input`, `Modal`, layout primitives) before creating one-off patterns.

## Quality Gates
- Run `pnpm run lint` after changes.
- Run `pnpm run build` for type/build validation.
- Keep dependencies minimal and avoid adding paid/external UI libraries.

## Consistency Rules
- New pages/sections should follow: `Section` + `Container` + `Stack/Grid` composition.
- Typography should use token scales (`--fs-h1`, `--fs-h2`, etc.).
- Color tokens should remain dark-mode extensible (`:root[data-theme='dark']`).
