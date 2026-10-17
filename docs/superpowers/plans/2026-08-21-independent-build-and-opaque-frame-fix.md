# Independent Build and Opaque Frame Fix Implementation Plan

**Goal:** Make the Liquid Glass plugin buildable as a standalone package and ensure the DSH main frame remains transparent so the wallpaper canvas is visible.

**Architecture:** Keep the existing Cordis client entry and WebGL pipeline. Replace workspace-only build assumptions with a local esbuild-based bundle that preserves DSH platform modules as runtime externals, and add a DOM stamper that applies transparent inline styles to the actual DSH frame/root containers as they are mounted.

**Tech Stack:** TypeScript, esbuild, React 18, CSS Modules, Cordis plugin runtime, WebGL.

## Tasks

1. Update package metadata and add standalone build scripts/dependencies.
2. Add runtime frame transparency stamping with cleanup in the theme layer.
3. Preserve and review WebGL context recovery and ambient layer stacking.
4. Build `lib/index.js`, `lib/client.js`, and type output; run static checks.
5. Back up and deploy the generated package to the three approved DSH locations.

## Verification

- `npm install` succeeds in the standalone package.
- `npm run bundle` exits successfully.
- `git diff --check` reports no whitespace errors.
- Each deployment directory contains the generated `lib/client.js` and matching package files.
- DSH is restarted only after all three copies are written.
