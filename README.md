# Bellmont — Fine Neckwear

React + Vite storefront for Bellmont. Orders are sent by WhatsApp / Instagram message (no payment gateway).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## The ties — `src/data/ties/`

Every tie has its own file named after its code, e.g. `src/data/ties/T5601.json`. All codes, with photos, are listed in [TIE-CODES.md](TIE-CODES.md).

### What a code means

`T` + **colour digit** + **pattern digit** + **two-digit number**. `T2801` = navy (2), paisley (8), number 01.

| digit | 1st: colour | 2nd: pattern |
|---|---|---|
| 0 | Black | Solid |
| 1 | Grey | Textured |
| 2 | Navy | Stripe |
| 3 | Blue | Dots |
| 4 | Green | Check |
| 5 | Burgundy | Geometric |
| 6 | Red | Medallion |
| 7 | Purple | Floral |
| 8 | Brown | Paisley |
| 9 | Beige | Special (anything else) |

There is room for 99 ties in each colour + pattern pair. The digits are the `code` fields in `src/data/catalog.json`; don't change them once ties use them.

### Add a new tie

```bash
npm run tie:add -- "photo.png" --color navy --pattern stripe --name "Harbour Stripe" --name-ar "خطوط الميناء"
```

This gives the tie the next free code, makes the web-sized photos in `public/ties/`, writes its JSON file and updates `TIE-CODES.md`. Optional: more photos after the first, `--description`, `--description-ar`, `--price` (default 50). Then open the new file and adjust the styling details. Photos look best in 4:5 portrait.

To add another photo to a tie you already have (it becomes the second photo on its page):

```bash
npm run tie:photo -- T5601 "photo.jpg"
```

`npm run ties:check` finds mistakes in the tie files (it also runs before every build). `npm run ties:index` refreshes `TIE-CODES.md` after you edit names by hand.

### Search words

The search understands English and Arabic. A colour word finds ties by their main `color` only, not by `accentColors`. Other words customers may type for a colour, pattern or occasion (e.g. *maroon*, *خمري*) are the `words` lists in `src/data/catalog.json`; add more there.

### Fields

| field | meaning |
|---|---|
| `id` | the code, shown to customers and in order messages |
| `slug` | URL of the product page: `/tie/<slug>` (don't change it after sharing links) |
| `active` | `false` hides the tie from the shop. Prefer this to deleting the file: the code is never reused and old order links still work. A hidden tie may have no photos (`images: []`, `thumb: null`) |
| `name`, `description` + `_ar` | English and Arabic text |
| `collection`, `color`, `pattern`, `accentColors` | ids from `src/data/catalog.json` |
| `price`, `compareAt` | price; `compareAt` shows a crossed-out old price (or `null`) |
| `material`, `width`, `length` + `_ar` | hidden on the site while `null`. Fill them in to show them |
| `style` | `occasions`, `suits`, `shirts`, `season` (ids from `catalog.json`) and `knot` (id from `guide.json`) |
| `featured` | `1`, `2`, `3`… = order in "Featured" in the collection. `null` = not featured |
| `special` | `true` = one of the specials: gets the smaller discount in an offer, and *The House Favourites* shows three of them, picked again on every visit |
| `addedOn` | date, used by the "Newest" sort |
| `tags` | badge on the card: `bestseller`, `new`, `limited` |
| `images`, `thumb` | photos, and the small version for the grid |
| `palette` | colours for the illustrated tie, used only if there is no photo |
| `sourcePhotos` | original file names of the full-size photos |

The full-size originals are in `tie-originals/`, named by code. That folder is not uploaded to GitHub, so keep a backup; the site only uses the web copies in `public/ties/`.

There is no stock / sold-out system on purpose: customers can order any tie, and if one isn't available you suggest an alternative in the chat.

## Offer on / off — `src/data/site.json`

```json
"offer": { "on": true, "percent": 20, "specialPercent": 15 }
```

`"on": false` ends the offer: normal prices return and the top strip and badges disappear. `percent` is for all ties, `specialPercent` for ties with `"special": true`. Leave the prices in the tie files alone; they are the normal prices. Offer prices are whole shekels, rounded down. Orders already sent keep the price they were made with.

## Seasons: Bell's greeting and colours — `src/data/campaigns.json`

- `"current"` picks the season: `opening`, `everyday`, `ramadan`, `eid`, `winter`, `graduation`. It changes Bell's tie, his greeting, the header colours and the offer's name.
- `"show": false` hides Bell.
- Each season has its texts (`…_ar` for Arabic), the tie colours (`base`, `accent`), the two `card` colours and an `effect` (`confetti`, `snow`, `stars` or `none`). Copy a block to make a new season.

## Bell and the FAQ page — `src/data/faq.json`

Bell (the helper in the corner) and `/faq` use the same answers, so change them once here.

- `q` / `a` are the question and answer, `…_ar` the Arabic. `aNoOffer` is used when no offer is running.
- `words` are the words customers may type; Bell picks the answer with the most matches.
- `{normal}`, `{price}`, `{specialPrice}`, `{percent}`, `{special}`, `{offerName}` are filled in automatically.
- `action` adds a button: `catalog`, `guide`, `wishlist`, `privacy` or `whatsapp`. `next` lists the questions offered afterwards.
- Cities Bell knows are in `src/data/places.json`: `deliver` gets a clear yes, `ask` sends the customer to WhatsApp first. Each line is English name, Arabic name, then other spellings.
- Bell's styling advice is in `src/data/style.json`: for each suit colour, the tie colours that go with it, a score from 0 to 5 and the reason he gives (English, Arabic). He also uses each tie's occasions, accent colours and photo colour. In the same file: `wear` (best shirts and shoes for each suit; `fine` = shoes that are acceptable), `shoes` (tie colours that go with each shoe colour), `dresses` (tie colours for the bride's or partner's dress, best first) `moments` (what summer, winter, day and evening do to the tie colours; `light` above 0 prefers lighter ties, below 0 darker ones), `momentTips`, `gifts` (who a gift can be for, the words for them, and the tie colours and patterns that suit them) and `extras` (tips for the belt, socks, watch, pocket square and vest). For a groom and the men with him, Bell picks one tie for the groom and three quieter ones in its colours, so keep `color`, `accentColors` and `pattern` right on every tie.
- `bellOnly` answers are not shown on the FAQ page.

## Google search — `src/seo.js`

Every build writes a page for each tie with its own title and description, plus `sitemap.xml` and `robots.txt`. New ties are added by themselves. The titles of the home, FAQ and privacy pages are in `src/seo.js`; ties use their name and description.

## Privacy policy — `src/data/privacy.json`

It describes what the site does today. Update it (and `updated`) before switching on Google Analytics (`analytics.ga4`) or `ordersSheetUrl`, or adding any new service.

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
