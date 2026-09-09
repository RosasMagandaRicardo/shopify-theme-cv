# Accessibility surfaces and limits

This theme ships a **native** accessibility toolbar (Liquid + CSS + vanilla JS). It is not UserWay, AccessiBe, or any overlay. It does not inject third-party scripts and it does not rewrite ARIA on the page at runtime.

## What the toolbar does (Online Store)

Visitor actions persist in `localStorage` (`shopify-a11y-prefs`) and apply as `data-a11y-*` attributes on `<html>`:

- Contrast+ (invert / dark / light)
- Smart contrast (high-contrast tokens)
- Highlight links
- Bigger text (4 levels)
- Text spacing, line height, text align
- Pause animation (also respects `prefers-reduced-motion`)
- Hide images (shows `alt` as text)
- Dyslexia-friendly (Lexend) and legible (Atkinson Hyperlegible) fonts
- Big cursor, reading mask, reading guide
- Image tooltips from `alt`
- Page structure (headings and landmarks)
- Saturation (low / high / grayscale)
- Dictionary (Wiktionary; Ctrl/Cmd+M)
- Eight profiles (motor, blind, dyslexia, color blind, cognitive, ADHD, visually impaired, seizure)
- Reset all

Merchant controls live in **Theme settings → Accessibility toolbar** (on/off, corner, color, which actions to show).

## What we do not replicate

| UserWay item | Why it is out of this theme |
|---|---|
| In-page screen reader (TTS) | Fights native AT (NVDA, JAWS, VoiceOver). Semantic HTML + skip link is the native path. The Blind profile enables highlight links, tooltips, page structure, and larger text instead. |
| Voice navigation | Unreliable, English-only in UserWay, does not cover checkout. |
| AI DOM remediations (ART) | Fixes must live in Liquid/source and Admin alt text, not in a client overlay. |
| Live machine translation of the storefront | Use Shopify Markets + Translate & Adapt. |
| Litigation support / VPAT / manual audits | Legal and expert services, not theme code. |
| Site-wide monitoring of hundreds of URLs | Theme Check / Lighthouse / axe in CI; not a SaaS portal. |

## Surfaces the toolbar does **not** cover

1. **Checkout** — Checkout Extensibility / Branding only. Theme JS does not run on `/checkout`.
2. **Customer accounts (new)** — Customer Account UI Extensions.
3. **Shop Pay, invoices, notification emails** — email notification Liquid, not the storefront widget.
4. **Third-party app embeds** — review widgets, chat, upsells inject their own HTML. An overlay cannot reliably fix them either.

## Source-code accessibility (always on)

Even with the toolbar disabled:

- Skip link to `#MainContent` in `layout/theme.liquid`
- Visible `:focus-visible` in `base.css`
- Demo sections: FAQ `aria-controls`, lookbook dialogs outside buttons, carousel pause on hover/focus, hero video pause, catalog `aria-pressed`

Merchants still need real **image alt** in Admin and WCAG AA contrast in color schemes.
