# Changelog

## [2.1.0] - Unreleased

The package is now called `particlefx`. It was `package-particlefx`, which stays at 2.0.2. To upgrade, install `particlefx` and change your import to match.

### Added

- `brightness` and `maxParticles` options.
- `hexagon`, `star` and `diamond` shapes, and custom shape functions.
- `rem` and decimal sizes, such as `20rem` and `33.5vw`.
- `resize()` method.
- Exported TypeScript types and `presets`, and a CommonJS build for `require()`.
- `ParticleFX` global for script tags, replacing the misnamed `DiscordWebhookLibrary`. `window.ParticleCanvas` still works.
- Unit and browser tests.

### Changed

- Particle colors are worked out once instead of on every frame, which makes drawing faster.
- `%` heights use the container's height instead of its width.
- `stopAnimation()` lasts until `startAnimation()`, even if the image changes.

### Fixed

- The animation no longer runs forever when `destroy()` is called before the image loads.
- Canvases sized in `%`, `vw` or `vh` resize with the window.
- Sizes that can't be read fall back to the default instead of giving a blank canvas.
- `updateConfig({ preset })` applies the preset.
- `updateConfig()` keeps particles in place unless the image, size, gap or limit changes.
- Options set to `undefined` keep their defaults, and a gap of 0 no longer freezes the page.
- Fractional gaps sample the right pixels.
- Vortex mode does nothing until a click creates the vortex.

## [2.0.0] - 2025-08-06

### Features

- **New Structure**: The project has been completely restructured for better maintainability and scalability.
  - The entire codebase has been migrated from JavaScript to TypeScript, providing improved type safety and developer experience.
  - The code is now organized into modules within the `src` directory, separating concerns such as canvas creation, particle logic, event handling, and configuration.
- **Build System**: Introduced Vite for a modern and efficient build process.
  - Added `vite.config.ts` to manage the build configurations.
  - The library is now bundled into `es` and `umd` formats.
- **Code Quality**: Integrated ESLint and Prettier to enforce a consistent code style and catch potential errors.
  - Added `.eslintrc.js` and `.prettierrc.json` configuration files.
- **Updated Dependencies**: The `package.json` has been updated with new dev dependencies for TypeScript, ESLint, Prettier, and Vite.

### BREAKING CHANGES

- The main entry point of the package has been changed. Please refer to the updated `package.json` for the new file paths.
- The internal API has been refactored to support the new modular structure.
