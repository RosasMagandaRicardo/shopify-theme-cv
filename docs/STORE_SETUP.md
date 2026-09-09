# Store setup guide

After pushing the theme to your dev store, complete these steps in Shopify Admin.

## 1. Import demo products

1. Go to **Products → Import**
2. Upload [`data/demo-products.csv`](../data/demo-products.csv)
3. Confirm import (15 products with variants)

## 2. Create collections

| Collection handle | Title | Rule |
|---|---|---|
| `all` | All (default) | Already exists |
| `featured-demo` | Featured Demo | Product tag equals `demo` |

Alternatively assign all imported products to a manual collection named **Featured Demo**.

## 3. Create pages

Create the following pages and assign the corresponding theme template:

| Page handle | Title | Template |
|---|---|---|
| `sections` | Section Catalog | `sections` |
| `about` | About Project | `about` |
| `demo-hero` | Demo: Hero | `demo-hero` |
| `demo-carousel` | Demo: Carousel | `demo-carousel` |
| `demo-lookbook` | Demo: Lookbook | `demo-lookbook` |
| `demo-comparison` | Demo: Comparison | `demo-comparison` |
| `demo-testimonials` | Demo: Testimonials | `demo-testimonials` |
| `demo-faq` | Demo: FAQ | `demo-faq` |
| `demo-countdown` | Demo: Countdown | `demo-countdown` |
| `demo-a11y` | Demo: Accessibility | `demo-a11y` |
| `accessibility` | Accessibility statement | `accessibility` |

## 4. Configure navigation (Main menu)

Suggested menu structure:

```
Home → /
Section catalog → /pages/sections
Shop → /collections/all
About → /pages/about
```

## 5. Enable bilingual (ES/EN)

1. Go to **Settings → Languages**
2. Add **Spanish** as a published language
3. The header language selector (already enabled) will appear when 2+ languages are active

## 6. Assign lookbook products

On the **Demo: Lookbook** page, open the theme editor and assign real products to each hotspot block.

## 7. Accessibility

1. Create pages `demo-a11y` (template **demo-a11y**) and `accessibility` (template **accessibility**).
2. Theme editor → **Theme settings → Accessibility toolbar**: leave enabled, pick corner and brand color, hide unused actions if needed.
3. Add **Accessibility** to the footer menu (`/pages/accessibility`).
4. Product media: every image needs **alt text** in Admin (Products → media). Empty alt is only for decorative theme images.
5. Color schemes: keep body text and buttons at WCAG 2.2 AA against the background (roughly 4.5:1 for body, 3:1 for large text). Scheme-1 defaults are dark on light.
6. Limits (checkout, customer accounts, TTS, legal/VPAT) are documented in [`docs/ACCESSIBILITY.md`](ACCESSIBILITY.md).

## 8. Sticky ATC demo

Visit any product page (e.g. `/products/demo-backpack-14`) and scroll past the buy box to see the sticky add-to-cart bar.

## 9. Deploy

```bash
shopify theme dev --store YOUR-STORE.myshopify.com
shopify theme push --store YOUR-STORE.myshopify.com
```

Set storefront password in **Online Store → Preferences** before sharing on your CV.
