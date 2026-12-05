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
| `tags` | `bestseller`, `new`, `limited` |

**Adding photos:** put the files in `public/ties/` and list them in `images`. Once a tie has photos they replace the illustration everywhere. Portrait 3:4 photos look best.

There is no stock / sold-out system on purpose: customers can order any tie, and if one isn't available you suggest an alternative in the chat.

## Contact & brand — `src/data/site.json`

| field | meaning |
|---|---|
| `contact.whatsapp` | WhatsApp number (international format, digits only) |
| `contact.instagram` | Instagram handle |
| `ordersSheetUrl` | Google Sheet web-app URL — every order is saved there (see below) |
| `analytics.ga4` | optional Google Analytics 4 ID (`G-XXXXXXX`) for visitor statistics |

## Order book in Google Sheets — `google-sheet/`

Every order is saved to your Google Sheet the moment the customer presses *Send on WhatsApp / Instagram* — no server needed.
Set it up once with [google-sheet/SETUP.md](google-sheet/SETUP.md) (≈5 minutes).
In the sheet, set an order's **Status** to **Delivered** to accept it financially: the delivery date is stamped automatically and the **Finance** tab adds it to revenue (totals, waiting money, month by month).

## Wishlist & recently viewed

Both are kept on the visitor's own device. The ♥ on every tie saves it to `/wishlist`, where it can be added to the order in one tap or shared as a link (`/wishlist?ties=…`).
Product pages and the home page show the visitor's *Recently viewed* ties.

## Tie guide — `src/data/guide.json`

Knots (name, level, time, occasion, collar, description — English + Arabic), each with a how-to video, plus the golden rules.
Put a video link in a knot's `video` field: a YouTube link (incl. Shorts), an Instagram reel link, or a file in `public/videos/` (e.g. `"/videos/windsor.mp4"`).
A knot without a video shows a placeholder until one is added.

## Visitor analytics (optional)

Create a free Google Analytics 4 property, copy its Measurement ID into `analytics.ga4`, and redeploy.
You'll see visitors, countries, devices and pages, plus shop events: `view_item`, `add_to_wishlist`, `add_to_cart`, `begin_checkout`, `order_sent`, `tie_guide`.
Order-link pages (which contain customer details) are never reported.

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
