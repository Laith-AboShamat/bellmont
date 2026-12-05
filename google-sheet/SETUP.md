# Bellmont order book — Google Sheets setup (5 minutes, free)

Every order a customer sends from the website is saved as a row in your Google Sheet automatically —
even if the customer never presses Send in WhatsApp / Instagram afterwards.

## 1. Create the sheet

1. Go to <https://sheets.new> (signed in to the Google account Bellmont uses).
2. Name it e.g. **Bellmont Orders**.

## 2. Add the script

1. In the sheet: **Extensions → Apps Script**.
2. Delete everything in `Code.gs`, paste the whole content of [`Code.gs`](Code.gs) from this folder, and press **Save** (💾).
3. In the function list at the top choose **setup** and press **Run**.
   Google asks for permission the first time → *Review permissions* → choose your account →
   *Advanced* → *Go to project (unsafe)* → *Allow*. (It says "unsafe" only because you wrote the script yourself.)
4. Back in the sheet you now have an **Orders** tab, a **Finance** tab and a **Bellmont** menu.

## 3. Connect it to the website

1. In Apps Script: **Deploy → New deployment** → gear icon → **Web app**.
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
2. Press **Deploy** and copy the **Web app URL** (ends with `/exec`).
3. Paste it into `src/data/site.json`:

   ```json
   "ordersSheetUrl": "https://script.google.com/macros/s/XXXXXXXX/exec"
   ```

4. Rebuild / redeploy the website. Done.

> If you change `Code.gs` later: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**
> (the URL stays the same).

## Using it

| Column | Meaning |
|---|---|
| **Status** | Dropdown: `New` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled` |
| **Delivered on** | Filled in automatically when you set Status to **Delivered** (cleared if you change it back) |
| **Sent via** | WhatsApp, Instagram or both |
| **Order file** | Link that opens the branded order file |

- Rows are coloured by status (delivered = green).
- **Delivered = financially accepted.** Only delivered orders count as revenue in the **Finance** tab:
  accepted revenue, number of delivered orders and ties, money still waiting, cancellations,
  average order and a month-by-month table.
- Select several rows and use **Bellmont → Mark selected orders as Delivered** to accept many at once.
- If a tie isn't available, keep the order, message the customer with an alternative and edit the Items cell.

## Notes

- The web-app URL only accepts new orders — nobody can read your sheet through it.
- The same order sent twice (WhatsApp and Instagram) is stored once.
