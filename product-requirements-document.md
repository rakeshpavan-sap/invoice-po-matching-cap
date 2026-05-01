# Product Requirements Document (PRD)

**Title:** Invoice to PO Matching Application  
**Date:** 2026-04-30  
**Owner:** Accounts Payable / BTP Development Team  
**Solution Category:** BTP Extension

---

## Product Purpose & Value Proposition

**Elevator Pitch:**  
Accounts payable clerks receive supplier invoices that cannot be automatically matched to a purchase order. Without a purpose-built tool, they resort to spreadsheets or direct ERP navigation — both slow and error-prone. This CAP application gives them a dedicated UI to view unmatched invoices, browse open POs, and confirm a match in one place.

**Business Need:**  
There is no standard, standalone UI that provides a filtered view of unmatched invoices alongside open purchase orders and allows a clerk to link them with a single action. SAP S/4HANA covers invoice processing and PO management, but not a custom lightweight matching workflow in an isolated data store.

**Expected Value:**  
- Reduced time spent resolving unmatched invoices by centralising the matching task in a single UI.
- Fewer matching errors compared to manual spreadsheet-based approaches.
- Audit trail for every match action, supporting internal controls and period-end close.

**Product Objectives (Prioritized):**
1. Provide a clear, filtered view of all invoices with status "Unmatched".
2. Provide a clear, filtered view of all purchase orders with status "Open".
3. Allow a user to select an invoice and a PO and confirm a match, updating both statuses atomically.
4. Record every match with timestamp and user for audit purposes.

---

## User Profiles & Personas

### Primary Persona: Accounts Payable Clerk

Maria is a 34-year-old AP clerk who processes 30–50 supplier invoices per week. She currently downloads invoice lists from the ERP and cross-references them with a PO list in a shared spreadsheet. This process takes significant time, is error-prone when multiple clerks work simultaneously, and provides no audit trail. She is comfortable with web-based UIs but not with complex ERP transactions. She needs a simple tool that surfaces exactly the work she has to do — no more, no less.

### Secondary Persona: Accounts Payable Supervisor

James is a 42-year-old AP supervisor who oversees a team of four clerks. He needs confidence that matched invoices are correctly linked to POs and that all actions are logged. He does not perform matching himself but reviews match history at month-end close to reconcile payables.

---

## Goals and Non-Goals

### Goals (In Scope)

- Display all invoices with status "Unmatched" in a searchable, filterable list.
- Display all purchase orders with status "Open" in a searchable, filterable list.
- Allow a clerk to select one invoice and one PO and confirm a match.
- On match confirmation: set the invoice status to "Matched", set the PO status to "Matched", and record the match in a dedicated entity with timestamp and user.
- Provide a read-only match history view.
- Seed the application with realistic sample data for demonstration.

### Non-Goals (Out of Scope)

- Integration with SAP S/4HANA or any external ERP system (standalone data store only).
- Automatic or AI-based invoice matching.
- Invoice creation or purchase order creation workflows.
- Payment processing or approval workflows.
- Multi-currency or tax calculation logic.

---

## Requirements

### Must-Have Requirements

**R1: Unmatched Invoice List**

- **Problem to Solve**: Clerks have no dedicated view of invoices that still need to be matched to a PO.
- **User Story**: As an AP Clerk, I need to see a list of all unmatched invoices so that I can identify which ones require action.
- **Acceptance Criteria**:
  - Given invoices exist with status "Unmatched", when I open the Invoices view, then only unmatched invoices are displayed by default.
  - Each row shows: Invoice Number, Supplier, Invoice Date, Amount, Currency, Status.
  - The list supports search by Invoice Number or Supplier.
- **Maps to Objective**: Objective 1
- **Priority Rank**: 1

**R2: Open Purchase Order List**

- **Problem to Solve**: Clerks need to identify which POs are available for matching without navigating the ERP.
- **User Story**: As an AP Clerk, I need to see a list of all open purchase orders so that I can select the right one when matching an invoice.
- **Acceptance Criteria**:
  - Given POs exist with status "Open", when I open the Purchase Orders view, then only open POs are displayed by default.
  - Each row shows: PO Number, Vendor, PO Date, Total Amount, Currency, Status.
  - The list supports search by PO Number or Vendor.
- **Maps to Objective**: Objective 2
- **Priority Rank**: 2

**R3: Manual Invoice Matching**

- **Problem to Solve**: Clerks have no in-app way to assign an invoice to a PO.
- **User Story**: As an AP Clerk, I need to select an unmatched invoice and an open PO and confirm the match so that both documents are linked and their statuses are updated.
- **Acceptance Criteria**:
  - Given I have selected one unmatched invoice and one open PO, when I click "Match", then:
    - The invoice status changes to "Matched".
    - The PO status changes to "Matched".
    - A match record is created with invoice ID, PO ID, matched-by user, and timestamp.
  - The matched invoice no longer appears in the Unmatched Invoices list.
  - The matched PO no longer appears in the Open POs list.
  - If either document has already been matched, the action is rejected with an informative message.
- **Maps to Objective**: Objective 3
- **Priority Rank**: 3

**R4: Match History View**

- **Problem to Solve**: Supervisors and auditors need a record of all matching actions for period-end reconciliation.
- **User Story**: As an AP Supervisor, I need to view all completed matches with their audit details so that I can reconcile payables at month-end.
- **Acceptance Criteria**:
  - A Match History view lists all completed matches.
  - Each row shows: Invoice Number, PO Number, Matched By, Matched At.
  - The list is read-only.
- **Maps to Objective**: Objective 4
- **Priority Rank**: 4

---

## Solution Architecture

**Architecture Overview:**  
A CAP Node.js backend deployed on SAP BTP Cloud Foundry, backed by SQLite (local) or SAP HANA Cloud (production). A React frontend using SAP UI5 Web Components is served as a static site. Data is fully self-contained — no external ERP integration.

**Key Components:**

- **CAP Service (Node.js)**: Defines `Invoices`, `PurchaseOrders`, and `InvoiceMatches` entities. Exposes an OData V4 service with a custom action `matchInvoice(invoiceId, purchaseOrderId)`.
- **React Frontend**: Two-panel layout — unmatched invoices on the left, open POs on the right. Selection triggers the match action. Includes a Match History tab.
- **SQLite / SAP HANA Cloud**: Persistence layer for all entities.
- **Sample Data**: A `db/data/` seed folder with CSV files for initial invoices and purchase orders.

**Integration Points:**

- None (standalone). Future extension point: pull invoices from `API_SUPPLIERINVOICE_PROCESS_SRV` and POs from `CE_PURCHASEORDER_0001` when S/4HANA integration is required.

**Deployment Environments:**

- **Local dev**: SQLite, `cds watch`.
- **BTP**: SAP HANA Cloud as persistence, deployed via MTA.

---

## Milestones

### M1: Invoice Received

- **Description**: A new supplier invoice is created in the system with status "Unmatched".
- **Achieved when**: An `Invoices` record exists with `status = 'Unmatched'`.
- **Log on achievement**: `M1.achieved: invoice created with status Unmatched, invoiceId={id}`
- **Log on miss**: `M1.missed: invoice creation failed or status not set to Unmatched`

### M2: PO Reviewed

- **Description**: A user opens the Open POs list and selects a PO as a matching candidate.
- **Achieved when**: A PO is selected in the UI alongside an unmatched invoice.
- **Log on achievement**: `M2.achieved: PO selected for matching, poId={id}, invoiceId={id}`
- **Log on miss**: `M2.missed: no PO selected within matching session`

### M3: Match Confirmed

- **Description**: User confirms the invoice-to-PO assignment; both statuses change to "Matched".
- **Achieved when**: `matchInvoice` action completes successfully and an `InvoiceMatches` record is created.
- **Log on achievement**: `M3.achieved: invoice matched to PO, matchId={id}, invoiceId={id}, poId={id}`
- **Log on miss**: `M3.missed: matchInvoice action rejected or failed, invoiceId={id}, poId={id}`

### M4: Match Audit Available

- **Description**: The completed match is visible in the Match History view.
- **Achieved when**: The match record appears in the Match History list with full audit fields.
- **Log on achievement**: `M4.achieved: match record visible in history, matchId={id}`
- **Log on miss**: `M4.missed: match record not found in history after confirmed match`

---

## Risks, Assumptions, and Dependencies

### Risks

- Sample data quality: if seed data does not reflect realistic invoice/PO patterns, user acceptance testing may not surface edge cases.
- Concurrent matching: two clerks matching the same invoice simultaneously could cause conflicts; optimistic locking or a status check before commit is required.

### Assumptions (Validate These)

- The application will be used by a small team (< 20 concurrent users); no high-throughput design is needed initially.
- SAP HANA Cloud is available in the target BTP subaccount for production deployment.

### Dependencies

- SAP BTP subaccount with Cloud Foundry environment.
- SAP HANA Cloud instance (for production) or SQLite (for local development).
