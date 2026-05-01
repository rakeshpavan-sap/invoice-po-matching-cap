# Invoice to PO Matching Application

CAP-based BTP Extension for manual invoice-to-purchase-order matching

## Business challenge

Accounts payable clerks need a dedicated UI to view supplier invoices that have not yet been matched to a purchase order, browse open purchase orders, and perform manual matching between the two. No standard SAP tool provides this exact workflow in a self-contained, custom-hosted application.

## Key Milestones

1. **Invoice received** – A new supplier invoice is created in the system with status "Unmatched".
2. **PO reviewed** – User browses and selects an open purchase order as the matching candidate.
3. **Match confirmed** – User confirms the invoice-to-PO assignment; invoice status changes to "Matched".
4. **Match audit available** – The completed match is recorded and visible in the match history.

## Business Architecture (RBA)

### End-to-End Process

Source to Pay (E2E-216)

### Process Hierarchy

```
Source to Pay (E2E-216)
└── Invoice to Pay (generic)
    └── Process supplier invoices (generic)
        └── Receive and process supplier invoices (BA-2951)
└── Procure to Receipt (generic)
    └── Purchase products and services (generic)
        └── Manage purchase order (BA-2922)
```

### Summary

The user's challenge maps directly to two sub-processes in the Source to Pay E2E: processing supplier invoices (receive, verify, match) and managing purchase orders (view open POs). The manual matching step is a coordination activity between these two sub-processes.

## Fit Gap Analysis

| Requirement (business) | Standard asset(s) found | API ORD ID | MCP Server ORD ID | Gap? | Notes / assumptions |
| ---------------------- | ----------------------- | ---------- | ----------------- | ---- | ------------------- |
| View unmatched supplier invoices | SAP S/4HANA (Supplier Invoice Processing SC312/SC5729) | `sap.s4:apiResource:API_SUPPLIERINVOICE_PROCESS_SRV:v1` | — | Yes | Standard S/4 covers processing but no standalone custom UI; user chose standalone data store |
| View open purchase orders | SAP S/4HANA (Purchase Order Processing SC416/SC5215) | `sap.s4:apiResource:CE_PURCHASEORDER_0001:v1` | — | Yes | Standard S/4 MM covers PO management; standalone data store chosen; no MCP server found |
| Manually match invoices to POs | No standard asset for custom manual matching UI | — | — | Yes | Core gap; requires custom CAP service and React UI |
| Record and persist match history | No standard asset | — | — | Yes | Custom entity in CAP data model required |

### Key findings
- No MCP servers exist for the Purchase Order or Supplier Invoice OData APIs in this landscape.
- The user explicitly chose a standalone data store — S/4HANA integration is out of scope for this build.
- SAP S/4HANA On Premise is the active ERP; an "Invoice Mapper" AI agent exists but is in phaseOut.
- All three functional requirements (list unmatched invoices, list open POs, manual match) are gaps requiring custom development.
- SAP Ariba Central Invoice Management covers invoice receipt management but not a standalone custom matching UI.
- The solution is a focused BTP Extension: CAP backend with a React + UI5 Web Components frontend.

## Recommendations

### Invoice-to-PO Manual Matching BTP Extension

#### Executive Summary

Build a standalone CAP application on SAP BTP that manages its own invoice and purchase order data, and provides a React-based UI for accounts payable clerks to view unmatched invoices, browse open POs, and perform manual matching.

#### Recommended Solution

A BTP Extension comprising:
- **CAP (Node.js) backend**: Entities for `Invoices`, `PurchaseOrders`, and `InvoiceMatches`. Services exposing filtered views (unmatched invoices, open POs) and a custom action `matchInvoice` to link an invoice to a PO.
- **React frontend** with SAP UI5 Web Components: A two-panel layout — unmatched invoices list on the left, open POs list on the right — with a "Match" action to assign an invoice to a selected PO.
- Data is self-contained in CAP's own persistence (SQLite for local dev, SAP HANA Cloud for production).

#### Problem Statement

Accounts payable teams lack a simple, purpose-built interface to resolve unmatched invoices by pairing them with open POs. Without it, matching is done manually in spreadsheets or directly in the ERP, which is error-prone and inefficient.

#### Affected User Roles

- Accounts Payable Clerk
- Accounts Payable Supervisor

#### Important factors

##### Self-contained and portable
The standalone data store means the application can be deployed and demonstrated independently of any ERP system, accelerating time to value.

##### Extensible to S/4HANA integration
The CAP service layer can be extended in the future to pull live PO and invoice data from SAP S/4HANA via the discovered OData APIs (`API_SUPPLIERINVOICE_PROCESS_SRV`, `CE_PURCHASEORDER_0001`) without changing the UI.

#### Potential risks

##### Data duplication if S/4HANA is integrated later
When the system is extended to pull from S/4HANA, reconciliation between the standalone store and the ERP data will require careful mapping and deduplication logic.

#### Recommended solution category

BTP Extension

#### Intent fit
92%
