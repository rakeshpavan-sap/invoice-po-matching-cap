using { my.matching as db } from '../db/schema';

service MatchingService @(path:'/matching') {

  @readonly entity Invoices       as projection on db.Invoices;
  @readonly entity PurchaseOrders as projection on db.PurchaseOrders;

  @readonly entity InvoiceMatches as select from db.InvoiceMatches {
    ID,
    invoice.invoiceNumber as invoiceNumber,
    purchaseOrder.poNumber as poNumber,
    matchedBy,
    matchedAt
  };

  action matchInvoice(invoiceId: UUID not null, purchaseOrderId: UUID not null) returns String;
}
