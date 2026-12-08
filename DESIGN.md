# DESIGN.md — Fullstack Universe

1. **Visual Language**: Warm-paper editorial textbook (`#F7EFE4` canvas, `#1D1B18` ink), crisp outlines, original low-detail isometric 2.5D SVG hardware, short labels, generous spacing.
2. **Token Contract**: Never hardcode raw hex values in components; reference semantic CSS custom properties from `@api-universe/design-tokens/tokens.css`.
3. **Typography & Layout**: `Times New Roman` editorial headings, `JetBrains Mono` technical labels, `16px` body target, `44px` preferred touch targets, focus-visible `#254E79` ring.
4. **2.5D Engine**: Stable SVG isometric projection (`UNIT_SCALE = 56`), complete node footprint measurement (`computeNodeScreenBounds`), 30px clearance (`resolveExistingCollisions`), 14-lane caption placement, directional arrows matching the legend, and accessible linear trace fallback.
5. **Motion**: Respects `prefers-reduced-motion` and user `reducedMotion` setting; playback speed `0.5x` / `1x` / `2x`.
