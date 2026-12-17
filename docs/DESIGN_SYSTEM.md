# ResolveX Design System

## Color Tokens
- Primary Navy: `#0B1F3A`
- Primary Blue: `#2563EB` (Deep Blue `#1D4ED8`)
- Teal: `#0D9488`
- Emerald: `#059669`
- Accent Saffron: `#F59E0B` (restrained accent)
- Light Background: `#F8FAFC` / Surface: `#FFFFFF`
- Dark Background: `#07111F` / Surface: `#0F1D30`
- Primary Text: `#0F172A` / Secondary Text: `#475569`
- Border: `#E2E8F0` (Dark: `#1E324D`)
- Error: `#DC2626`

## Typography
- Latin: `Plus Jakarta Sans` (`--font-plus-jakarta`)
- Devanagari (Hindi & Marathi): `Noto Sans Devanagari` (`--font-noto-devanagari`)
- Monospace: `JetBrains Mono` (`--font-jetbrains-mono`)
- Hero Heading: `clamp(2.375rem, 4.5vw + 1rem, 4.5rem)`
- Accessibility Text Scales: `16px` (normal), `18px` (large), `20px` (xlarge)

## Themes & Accessibility
- Light and Dark modes persisted in `localStorage` (`resolvex-theme`, with automatic migration from legacy keys), defaulting to system preference.
- Reduced motion (`prefers-reduced-motion` + manual toggle) and high-contrast border mode.
