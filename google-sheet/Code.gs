/**
 * Bellmont — order book in Google Sheets.
 *
 * The website sends every order here the moment the customer presses
 * "Send on WhatsApp" / "Send on Instagram". You manage it from the sheet:
 *   • Status column: New → Confirmed → Shipped → Delivered (or Cancelled)
 *   • Setting an order to "Delivered" stamps the delivery date and the order
 *     is financially accepted — it counts in the Finance tab.
 *
 * Setup: see google-sheet/SETUP.md
 */

const ORDERS = 'Orders'
const FINANCE = 'Finance'
const STATUSES = ['New', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']

const HEADERS = [
  'Order No', 'Ordered on', 'Customer', 'Phone', 'City', 'Address', 'Notes',
  'Items', 'Qty', 'Total (₪)', 'Sent via', 'Status', 'Delivered on', 'Order file', 'Language',
]
// 1-based column numbers
const COL = { id: 1, date: 2, total: 10, via: 11, status: 12, delivered: 13, link: 14 }

/* ------------------------------------------------------------------ */
/* Menu                                                                 */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Bellmont')
    .addItem('Set up / repair the sheet', 'setup')
    .addItem('Mark selected orders as Delivered', 'markSelectedDelivered')
    .addToUi()
}

/* ------------------------------------------------------------------ */
/* Receiving orders from the website                                    */
/* ------------------------------------------------------------------ */

function doPost(e) {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const o = JSON.parse(e.postData.contents)
    if (!o || !/^BM-\d{6}-\d{4}$/.test(String(o.orderId))) return reply({ ok: false })

    const sheet = ordersSheet()
    const clip = (v, n) => String(v == null ? '' : v).slice(0, n || 500)
    const items = (o.items || []).map((i) => `${clip(i.name, 80)} (${clip(i.id, 20)}) × ${Number(i.qty) || 1}`).join('\n')
    const qty = (o.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0)

    // The same order can be sent twice (e.g. WhatsApp, then Instagram): update instead of duplicating.
    const row = findRow(sheet, o.orderId)
    if (row) {
      const via = sheet.getRange(row, COL.via).getValue()
      const channel = clip(o.channel, 20)
      if (String(via).indexOf(channel) === -1) sheet.getRange(row, COL.via).setValue(via ? `${via}, ${channel}` : channel)
      return reply({ ok: true, updated: true })
    }

    sheet.appendRow([
      clip(o.orderId, 20),
      new Date(o.date || Date.now()),
      clip(o.customer && o.customer.name, 120),
      "'" + clip(o.customer && o.customer.phone, 40), // keep leading zeros / +
      clip(o.customer && o.customer.city, 80),
      clip(o.customer && o.customer.address, 300),
      clip(o.customer && o.customer.notes, 500),
      items,
      qty,
      Number(o.total) || 0,
      clip(o.channel, 20),
      'New',
      '',
      clip(o.link, 2000),
      clip(o.lang, 5),
    ])
    return reply({ ok: true })
  } finally {
    lock.releaseLock()
  }
}

function doGet() {
  return reply({ ok: true, service: 'Bellmont orders' })
}

/* ------------------------------------------------------------------ */
/* Delivered → financially accepted                                     */
/* ------------------------------------------------------------------ */

function onEdit(e) {
  const r = e.range
  const sheet = r.getSheet()
  if (sheet.getName() !== ORDERS || r.getRow() < 2) return
  if (r.getColumn() > COL.status || r.getLastColumn() < COL.status) return

  for (let row = r.getRow(); row <= r.getLastRow(); row++) {
    stampDelivery(sheet, row)
  }
}

function stampDelivery(sheet, row) {
  const status = sheet.getRange(row, COL.status).getValue()
  const cell = sheet.getRange(row, COL.delivered)
  if (status === 'Delivered') {
    if (!cell.getValue()) cell.setValue(new Date())
  } else if (cell.getValue()) {
    cell.clearContent() // moved back out of Delivered → no longer accepted
  }
}

function markSelectedDelivered() {
  const sheet = SpreadsheetApp.getActiveSheet()
  if (sheet.getName() !== ORDERS) return SpreadsheetApp.getUi().alert('Select order rows in the Orders tab first.')
  const range = sheet.getActiveRange()
  for (let row = Math.max(2, range.getRow()); row <= range.getLastRow(); row++) {
    if (!sheet.getRange(row, COL.id).getValue()) continue
    sheet.getRange(row, COL.status).setValue('Delivered')
    stampDelivery(sheet, row)
  }
}

/* ------------------------------------------------------------------ */
/* Sheet setup: headers, dropdown, colours, Finance tab                 */
/* ------------------------------------------------------------------ */

function setup() {
  const ss = SpreadsheetApp.getActive()
  const sheet = ordersSheet()

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#4a0c18').setFontColor('#f7f0e6')
  sheet.setFrozenRows(1)
  sheet.setColumnWidths(1, HEADERS.length, 130)
  sheet.setColumnWidth(8, 260)
  sheet.setColumnWidth(COL.link, 160)

  const rows = sheet.getMaxRows() - 1
  sheet.getRange(2, COL.date, rows).setNumberFormat('dd/mm/yyyy hh:mm')
  sheet.getRange(2, COL.delivered, rows).setNumberFormat('dd/mm/yyyy')
  sheet.getRange(2, COL.total, rows).setNumberFormat('#,##0 "₪"')
  sheet.getRange(2, 8, rows).setWrap(true)
  sheet.getRange(2, COL.status, rows).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build(),
  )

  // whole row colour by status
  const all = sheet.getRange(2, 1, rows, HEADERS.length)
  const rule = (status, colour) =>
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(`=$L2="${status}"`).setBackground(colour).setRanges([all]).build()
  sheet.setConditionalFormatRules([
    rule('Delivered', '#d9ead3'),
    rule('Shipped', '#fff2cc'),
    rule('Confirmed', '#e8f0fe'),
    rule('Cancelled', '#eeeeee'),
  ])

  let fin = ss.getSheetByName(FINANCE) || ss.insertSheet(FINANCE)
  fin.clear()
  const O = ORDERS
  fin.getRange('A1').setValue('Bellmont — Finance').setFontSize(16).setFontWeight('bold').setFontColor('#4a0c18')
  fin.getRange('A3:B9').setValues([
    ['Accepted revenue (delivered)', `=SUMIFS(${O}!J:J,${O}!L:L,"Delivered")`],
    ['Delivered orders', `=COUNTIFS(${O}!L:L,"Delivered")`],
    ['Ties delivered', `=SUMIFS(${O}!I:I,${O}!L:L,"Delivered")`],
    ['Waiting (New / Confirmed / Shipped)', `=SUMIFS(${O}!J:J,${O}!L:L,"New")+SUMIFS(${O}!J:J,${O}!L:L,"Confirmed")+SUMIFS(${O}!J:J,${O}!L:L,"Shipped")`],
    ['Orders waiting', `=COUNTIFS(${O}!L:L,"New")+COUNTIFS(${O}!L:L,"Confirmed")+COUNTIFS(${O}!L:L,"Shipped")`],
    ['Cancelled orders', `=COUNTIFS(${O}!L:L,"Cancelled")`],
    ['Average delivered order', `=IFERROR(B3/B4,0)`],
  ])
  fin.getRange('A3:A9').setFontWeight('bold')
  fin.getRange('B3').setNumberFormat('#,##0 "₪"')
  fin.getRange('B6').setNumberFormat('#,##0 "₪"')
  fin.getRange('B9').setNumberFormat('#,##0 "₪"')

  fin.getRange('A11').setValue('Accepted revenue by month (by delivery date)').setFontWeight('bold').setFontColor('#4a0c18')
  fin.getRange('A12').setFormula(
    `=IFERROR(QUERY(${O}!A2:O,"select year(M), month(M)+1, count(A), sum(I), sum(J) where L = 'Delivered' and M is not null group by year(M), month(M)+1 order by year(M) desc, month(M)+1 desc label year(M) 'Year', month(M)+1 'Month', count(A) 'Orders', sum(I) 'Ties', sum(J) 'Revenue (₪)'",0),"No delivered orders yet")`,
  )
  fin.setColumnWidth(1, 290)
  fin.setColumnWidths(2, 5, 110)
}

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */

function ordersSheet() {
  const ss = SpreadsheetApp.getActive()
  let sheet = ss.getSheetByName(ORDERS)
  if (!sheet) {
    sheet = ss.insertSheet(ORDERS, 0)
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
  }
  return sheet
}

function findRow(sheet, id) {
  const last = sheet.getLastRow()
  if (last < 2) return 0
  const hit = sheet.getRange(2, COL.id, last - 1).createTextFinder(String(id)).matchEntireCell(true).findNext()
  return hit ? hit.getRow() : 0
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
