namespace my.matching;

using { cuid } from '@sap/cds/common';

entity Invoices : cuid {
  invoiceNumber : String(20)    not null;
  supplier      : String(100)   not null;
  invoiceDate   : Date          not null;
  amount        : Decimal(15,2) not null;
  currency      : String(3)     not null default 'USD';
  status        : String(10)    not null default 'Unmatched';
}

entity PurchaseOrders : cuid {
  poNumber    : String(20)    not null;
  vendor      : String(100)   not null;
  poDate      : Date          not null;
  totalAmount : Decimal(15,2) not null;
  currency    : String(3)     not null default 'USD';
  status      : String(10)    not null default 'Open';
}

entity InvoiceMatches : cuid {
  invoice       : Association to Invoices;
  purchaseOrder : Association to PurchaseOrders;
  matchedBy     : String(100);
  matchedAt     : DateTime;
}
