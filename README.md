# Sections Demo — Shopify Theme Portfolio

**EN | [ES](#español)**

A live demo Shopify store showcasing **8 custom theme sections** built on a pruned [Dawn](https://github.com/Shopify/dawn) fork. Designed as a portfolio piece for e-commerce developers.

## Live demo

> Replace with your dev store URL after deploy: `https://YOUR-STORE.myshopify.com`

## What's included

| # | Section | Demo page | Tags |
|---|---------|-----------|------|
| 01 | Interactive Hero | `/pages/demo-hero` | Marketing |
| 02 | Collection Carousel | `/pages/demo-carousel` | Product |
| 03 | Shoppable Lookbook | `/pages/demo-lookbook` | Interactive, Product |
| 04 | Comparison Table | `/pages/demo-comparison` | Conversion |
| 05 | Testimonials Slider | `/pages/demo-testimonials` | Marketing |
| 06 | FAQ + JSON-LD | `/pages/demo-faq` | SEO |
| 07 | Countdown Banner | `/pages/demo-countdown` | Marketing, Conversion |
| 08 | Sticky Add to Cart | Any PDP | Conversion, Product |

Each demo page pairs the section with a **documentation panel** (`section-docs`) explaining theme editor settings and technical notes — bilingual ES/EN.

## Stack

- Liquid + JSON Schema (Shopify sections)
- Vanilla JavaScript (no frameworks)
- CSS custom properties (Dawn design tokens)
- Dawn fork (cart drawer, product cards, header)
- Theme Check CI
- Bilingual locales (`en.default.json`, `es.json`)

## Quick start

### Prerequisites

- [Shopify CLI](https://shopify.dev/docs/api/shopify-cli)
- Shopify Partner account + dev store

### Development

```bash
npm install -g @shopify/cli@latest
cd shopify-sections-demo
shopify theme dev --store YOUR-STORE.myshopify.com
```

### Deploy

```bash
shopify theme push --store YOUR-STORE.myshopify.com
```

See [docs/STORE_SETUP.md](docs/STORE_SETUP.md) for pages, menu, product import, and language setup.

## Project structure

```
sections/
  section-docs.liquid          # Documentation panel (meta section)
  section-catalog.liquid       # Section index with filters
  portfolio-home.liquid        # Portfolio landing
  portfolio-about.liquid       # About page
  demo-*.liquid                # 8 showcase sections
templates/
  index.json                   # Home: portfolio + catalog
  page.sections.json           # Full catalog page
  page.demo-*.json             # Demo + docs layouts
  product.json                 # Includes sticky ATC
assets/
  sections-demo.css            # Shared portfolio styles
  sections-demo.js             # Carousel, FAQ, countdown, etc.
data/
  demo-products.csv            # 15 products for import
```

## Architecture

```
Home (portfolio) → Section catalog → Individual demo pages (docs + live section)
                                   → Functional shop (PLP / PDP / cart)
```

Demo pages use a **side-by-side layout** on desktop: documentation sticky sidebar + live section preview.

## Portfolio assets checklist

- [ ] Deploy to dev store with password protection
- [ ] Record GIFs of theme editor configuring each section
- [ ] 2–3 min Loom walkthrough (catalog + theme editor)
- [ ] Add live URL + GitHub link to CV/LinkedIn
- [ ] Run Lighthouse mobile audit and note score in About page

## Theme Check

```bash
shopify theme check
```

CI runs automatically on push via GitHub Actions.

---

## Español

Tienda demo en vivo con **8 secciones custom** sobre un fork reducido de Dawn. Portfolio para desarrolladores e-commerce.

### Inicio rápido

```bash
shopify theme dev --store TU-TIENDA.myshopify.com
```

Consulta [docs/STORE_SETUP.md](docs/STORE_SETUP.md) para configurar páginas, menú, productos demo e idiomas ES/EN.

### Secciones incluidas

Catálogo completo en `/pages/sections` — cada demo incluye panel de documentación bilingüe con explicación de settings del theme editor.

---

Built by Ricardo · Shopify Theme Developer
