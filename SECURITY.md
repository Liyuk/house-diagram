# Security Policy

## Supported Versions

Security updates are applied to the latest `main` release line (`1.2.x`).

## Threat Model & Built-in Safeguards

`house-diagram` runs as a local CLI/library and as a 100% client-side static web playground (`docs/index.html`) with no backend server, no cookies, and no telemetry:

- **Pure-string XML/CSS parser (`src/linter/svg-parser.ts`):** `lintSvg` and `extractHouseSpecFromSvg` parse SVG text into data structures without executing scripts or evaluating `<foreignObject>` HTML.
- **`<img>`-safe SVG compilation & hygiene linting:** Compiled SVGs never emit `<script>`, `<foreignObject>`, external `@import` font URLs, or remote resource references. The standalone linter flags `<foreignObject>` (`IMG_FOREIGN_OBJECT`), external `@import`/`@font-face` URLs (`IMG_EXTERNAL_FONT_IMPORT`), and unescaped XML `&` (`XML_UNESCAPED_AMPERSAND`).
- **YAML parsing (`src/dsl/parser.ts`):** Uses `yaml` v2 (`parse`) in pure JSON-schema/YAML 1.2 data mode without arbitrary JS code execution tags.
- **Playground DOM rendering (`src/playground/app.ts`):** Diagnostic messages and user-supplied text labels are HTML-escaped (`escapeHtml`) before insertion. Note that pasting untrusted third-party raw SVGs into the **browser playground preview** renders that SVG inside the browser document; do not open untrusted SVGs containing `<script>` tags or event handlers in a privileged browser origin.

## Reporting a Vulnerability

If you discover a security vulnerability (for example: XSS in the playground preview, parser ReDoS/crash on crafted SVG or YAML input, or path traversal in CLI output):

1. **Do not** open a public issue with exploit details if it could impact active users.
2. Report privately via [GitHub Security Advisories](https://github.com/Liyuk/house-diagram/security/advisories/new) on `Liyuk/house-diagram`.
3. Include:
   - Affected version (`house-diagram --version` or commit SHA)
   - Minimal reproduction SVG or `.house.yaml` input
   - Impact description and suggested fix (if any)

We aim to acknowledge reports within 72 hours and ship a tested fix in the next patch release.
