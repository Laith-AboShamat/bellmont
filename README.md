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

## Styling — Tailwind CSS v4

- Brand colours, fonts, easings and animations are theme tokens in `src/index.css` (`@theme`), e.g. `bg-burgundy`, `text-gold-light`, `font-serif`.
- Shared class recipes (buttons, section titles, container) live in `src/ui.jsx`.
- `ar:` is a custom variant for Arabic-only styles; `rtl:` and logical utilities (`ps-`, `start-`, `end-`) handle the right-to-left layout.
- The opening curtain is a WebGL velvet shader in `src/components/curtainShader.js`.

## Orders

At checkout the customer enters name, phone, city, address and notes. The site builds a branded order image (`src/orderImage.js`) with an order number, the ties, total and details.

The order only ever goes to Bellmont — the customer never picks a recipient:

- **WhatsApp:** opens the Bellmont chat (`site.json` number) with the full order already typed in. The customer just taps Send.
- **Instagram:** opens the Bellmont DM and copies the order (Instagram doesn't allow pre-typed messages) — the customer pastes and taps Send.

Every message ends with an **order file link** (`/order#…`). The whole order is packed into the link itself (no server needed; the part after `#` is never sent to any server). Opening it shows the branded order file with a *Download* button — so Bellmont gets the file straight from the chat.

Websites cannot press Send for the customer, so that final tap is always theirs.

## Hosting

Works on Netlify (`public/_redirects`) and Vercel (`vercel.json`) out of the box.
