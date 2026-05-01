# Specification: invoice-po-matching-cap

> **Guidelines**: Read [guidelines.md](../guidelines.md) and [guidelines-cap.md](../guidelines-cap.md) before executing ANY tasks below. Follow all constraints described there throughout execution.

## Basic Setup

- [ ] Read `product-requirements-document.md` and `intent.md` for full context
- [ ] Invoke the `cap-development` skill from `assets/invoice-po-matching-cap/` to set up the CAP project structure
- [ ] Install dependencies (`npm install`), validate the project starts (`cds watch`) and responds

## Data Model

- [ ] Create `db/schema.cds` with the following entities:
  - `Invoices` — fields: `ID` (UUID, key), `invoiceNumber` (String), `supplier` (String), `invoiceDate` (Date), `amount` (Decimal), `currency` (String, max 3), `status` (String — values: `Unmatched`, `Matched`)
  - `PurchaseOrders` — fields: `ID` (UUID, key), `poNumber` (String), `vendor` (String), `poDate` (Date), `totalAmount` (Decimal), `currency` (String, max 3), `status` (String — values: `Open`, `Matched`)
  - `InvoiceMatches` — fields: `ID` (UUID, key), `invoice` (Association to `Invoices`), `purchaseOrder` (Association to `PurchaseOrders`), `matchedBy` (String), `matchedAt` (DateTime)

## Sample Data

- [ ] Create `db/data/` CSV seed files:
  - `db/data/my.app-Invoices.csv` — 8 sample invoices: 6 with `status=Unmatched`, 2 with `status=Matched`
  - `db/data/my.app-PurchaseOrders.csv` — 8 sample POs: 6 with `status=Open`, 2 with `status=Matched`
  - `db/data/my.app-InvoiceMatches.csv` — 2 sample match records (one for each already-matched invoice/PO pair)
  - Use realistic supplier/vendor names, amounts, and dates

## Service Definition

- [ ] Create `srv/matching-service.cds` exposing an OData V4 service `MatchingService`:
  - Expose `Invoices` as read-only with a filter annotation for `status = 'Unmatched'` (default view) — expose full entity for history queries
  - Expose `PurchaseOrders` as read-only with a filter annotation for `status = 'Open'` (default view) — expose full entity
  - Expose `InvoiceMatches` as read-only
  - Declare a custom action `matchInvoice(invoiceId: UUID, purchaseOrderId: UUID)` returning a `String` (confirmation message)
  - Add `@readonly` to `InvoiceMatches`

## Custom Action Handler

- [ ] Create `srv/matching-service.js` implementing `matchInvoice`:
  - Validate both `invoiceId` and `purchaseOrderId` are provided; return an error if missing
  - Fetch the `Invoice` record; reject if not found or `status !== 'Unmatched'` (error: "Invoice is not in Unmatched status")
  - Fetch the `PurchaseOrder` record; reject if not found or `status !== 'Open'` (error: "Purchase Order is not in Open status")
  - In a single transaction:
    - Update `Invoices` record: set `status = 'Matched'`
    - Update `PurchaseOrders` record: set `status = 'Matched'`
    - Insert a new `InvoiceMatches` record: `invoiceId`, `purchaseOrderId`, `matchedBy = req.user?.id || 'anonymous'`, `matchedAt = new Date().toISOString()`
  - Return confirmation string: `"Invoice <invoiceNumber> matched to PO <poNumber>"`
  - Log milestone statements on success and failure:
    - Success: `console.log('M3.achieved: invoice matched to PO, invoiceId=<id>, poId=<id>')`
    - Failure: `console.log('M3.missed: matchInvoice action rejected or failed, invoiceId=<id>, poId=<id>')`

## Tests

- [ ] Create `test/matching.test.js` (or `.spec.js`) using `@sap/cds/lib/test`:
  - Test: `matchInvoice` with a valid unmatched invoice and open PO → succeeds, both statuses updated, match record created
  - Test: `matchInvoice` with an already-matched invoice → returns error "Invoice is not in Unmatched status"
  - Test: `matchInvoice` with an already-matched PO → returns error "Purchase Order is not in Open status"
  - Test: `matchInvoice` with a non-existent invoice ID → returns error
- [ ] Run tests and confirm all pass

## React Frontend

- [ ] Invoke the `cap-development` skill frontend scaffolding from `assets/invoice-po-matching-cap/ui/`
- [ ] Build the React + SAP UI5 Web Components frontend with three views navigable via a tab bar or top navigation:

### View 1: Unmatched Invoices
- [ ] Fetch and display `Invoices?$filter=status eq 'Unmatched'` in a table
- [ ] Columns: Invoice Number, Supplier, Invoice Date, Amount, Currency, Status
- [ ] Support search/filter by Invoice Number or Supplier (client-side or OData `$filter`)
- [ ] Each row has a "Select" toggle/checkbox to mark the invoice for matching
- [ ] Only one invoice can be selected at a time

### View 2: Open Purchase Orders
- [ ] Fetch and display `PurchaseOrders?$filter=status eq 'Open'` in a table
- [ ] Columns: PO Number, Vendor, PO Date, Total Amount, Currency, Status
- [ ] Support search/filter by PO Number or Vendor
- [ ] Each row has a "Select" toggle/checkbox to mark the PO for matching
- [ ] Only one PO can be selected at a time

### Match Action
- [ ] Display a "Match" button that is enabled only when both one invoice and one PO are selected
- [ ] On click, call the `matchInvoice` OData action with the selected IDs
- [ ] On success: show a success message (e.g. SAP UI5 `MessageToast`), clear selections, refresh both lists
- [ ] On error: show the error message returned by the service

### View 3: Match History
- [ ] Fetch and display `InvoiceMatches?$expand=invoice,purchaseOrder` in a read-only table
- [ ] Columns: Invoice Number (from expanded invoice), PO Number (from expanded purchaseOrder), Matched By, Matched At
- [ ] Sort by `matchedAt` descending by default

## Validation

- [ ] Run `cds compile srv/` — confirm zero errors
- [ ] Run `cds watch` — confirm service starts on port 4004
- [ ] Verify via curl: `GET /odata/v4/MatchingService/Invoices?$filter=status eq 'Unmatched'` returns 6 records
- [ ] Verify via curl: `GET /odata/v4/MatchingService/PurchaseOrders?$filter=status eq 'Open'` returns 6 records
- [ ] Verify via curl: `GET /odata/v4/MatchingService/InvoiceMatches` returns 2 records
- [ ] Confirm the React frontend loads, both lists display, the Match button works end-to-end, and Match History updates after a match
