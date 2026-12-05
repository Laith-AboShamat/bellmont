# Bellmont — Fine Neckwear

React + Vite storefront for Bellmont. Orders are sent by WhatsApp / Instagram message (no payment gateway).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Edit the catalog — `src/data/catalog.json`

Each tie:

| field | meaning |
|---|---|
| `id` | reference code shown to customers and in order messages |
| `slug` | URL of the product page: `/tie/<slug>` (unique, no spaces) |
| `name`, `description`, `material`, `width`, `length` | English text |
| `name_ar`, `description_ar`, `material_ar`, `width_ar`, `length_ar` | Arabic text (falls back to English if missing) |
| `collection` | one of the `collections[].id` |
| `price`, `compareAt` | price; `compareAt` shows a crossed-out old price (or `null`) |
| `color` | one of the `colors[].id` (used by the colour filter) |
| `pattern` | `solid`, `weave`, `twill`, `stripe`, `dots`, `check`, `herringbone`, `foulard` |
| `palette` | `base` / `accent` colours for the illustrated tie (used while there is no photo) |
| `images` | list of photo paths, e.g. `["/ties/bm-001-front.jpg", "/ties/bm-001-detail.jpg"]` |
| `tags` | `bestseller`, `new`, `sale`, `limited` |
| `inStock` | `false` shows "Sold out" |

**Adding photos:** put the files in `public/ties/` and list them in `images`. Once a tie has photos they replace the illustration everywhere. Portrait 3:4 photos look best.

## Contact & brand — `src/data/site.json`

WhatsApp number (international format, digits only), Instagram handle and currency symbol.

## Translations — `src/i18n.jsx`

All interface text in English and Arabic. The language button in the navbar switches the whole site (including the right-to-left layout) and remembers the choice.

## Hosting

Works on Netlify (`public/_redirects`) and Vercel (`vercel.json`) out of the box.
