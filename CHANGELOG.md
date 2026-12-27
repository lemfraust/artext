## v0.1.0 - Initial Release

- Added fluent, immutable, and composable text styles interface
- Added nested style scopes with selective resets, inheritance, and style transitions.
- Added foreground, background, and underline colors with named, indexed, and RGB color support.
- Added blocks and segments for structured text composition.
- Added conditional rendering with scoped environments.
- Added hyperlinks.
- Added writer interface for custom rendering formats.
- Added main helper interface with configurable writers (ansi/console) and direct console output.

---

## v0.1.1 - Missing Exports
- Fixed missing exports core types.

---

## v0.1.2 - Build Fixes and Package Metadata

- Fixed TypeScript configuration to resolve incorrect JavaScript output.
- Added repository information to package metadata.

---

## v0.2.0 - Style API Refactor

- Replaced the ArtextStyle interface with a public callable class.
- Added ArtextStyle.clear() for resetting or removing style declarations.
- Refactored the not and inherit selectors to use clear().
- Optimized style updates to avoid unnecessary allocations.
- Eliminated circular runtime dependencies using type-only imports.
- Revised README documentation for clarity, accuracy, and consistency.

---

## v0.3.0 - Tagged Templates and Configurable Instances

- Added tagged template literal support for content composition and rendering.
- Introduced ArtextInstance as a callable, immutable, and independently configurable instance.
- Added from() and with() for creating and deriving instances using configuration objects or callbacks.
- Replaced global writer configuration with instance-based configuration.
- Added envbase configuration to instances and writers.
- Updated README documentation and examples to reflect the new API.

---

## v0.3.1 - Bug Fixes & Improvements

- Fixed named color validation incorrectly rejecting black (color index 0).
- Fixed numeric color validation to reject non-integer and non-finite values.
- Fixed `AnsiWriter` configuration immutability through readonly typing and runtime freezing.
- Generalized console writer configuration to support custom string-producing Artext writers.
- Added package keywords to improve npm discoverability.

---

## v0.4.0 - Callable Classes and Console Configuration

- Replaced the ArtextCall function with a public callable class supporting inheritance and runtime instance identification.
- Refactored styles and writers to extend ArtextCall.
- Added support for independent console formatters for log() and error().
- Improved instance configuration normalization and environment handling.
- Optimized instance execution through pre-resolved configuration.
- Refined public exports to exclude internal implementation helpers.
- Updated README documentation to reflect the new console configuration API.

---

## v0.4.1 - Console Return Values and Plain Text Rendering

- Fixed log() and error() to return the original structured Artext items instead of the rendered string.
- Added ax.plain() for direct plain text rendering while preserving structural formatting and conditional rendering.
- Added independent plain writer configuration to ArtextInstance, defaulting to the instance's Ansi writer with styling disabled.
- Updated README documentation and examples to reflect the new behavior.
