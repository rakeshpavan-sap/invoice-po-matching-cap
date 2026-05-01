const cds = require('@sap/cds')

const { GET, POST } = cds.test(__dirname + '/..')

describe('matchInvoice action', () => {

  it('should successfully match an unmatched invoice to an open PO', async () => {
    const invId = cds.utils.uuid()
    const poId  = cds.utils.uuid()

    await INSERT.into('my.matching.Invoices').entries({
      ID: invId, invoiceNumber: 'TST-001', supplier: 'Test Supplier',
      invoiceDate: '2024-03-01', amount: 1000.00, currency: 'USD', status: 'Unmatched'
    })
    await INSERT.into('my.matching.PurchaseOrders').entries({
      ID: poId, poNumber: 'PO-TST-001', vendor: 'Test Vendor',
      poDate: '2024-02-28', totalAmount: 1000.00, currency: 'USD', status: 'Open'
    })

    const { data } = await POST('/matching/matchInvoice', { invoiceId: invId, purchaseOrderId: poId })
    expect(data.value).toMatch(/TST-001/)
    expect(data.value).toMatch(/PO-TST-001/)

    const inv = await SELECT.one.from('my.matching.Invoices').where({ ID: invId })
    const po  = await SELECT.one.from('my.matching.PurchaseOrders').where({ ID: poId })
    expect(inv.status).toBe('Matched')
    expect(po.status).toBe('Matched')

    const match = await SELECT.one.from('my.matching.InvoiceMatches').where({ invoice_ID: invId })
    expect(match).toBeTruthy()
  })

  it('should reject when invoice is already Matched', async () => {
    const invId = cds.utils.uuid()
    const poId  = cds.utils.uuid()

    await INSERT.into('my.matching.Invoices').entries({
      ID: invId, invoiceNumber: 'TST-002', supplier: 'Test Supplier',
      invoiceDate: '2024-03-01', amount: 500.00, currency: 'USD', status: 'Matched'
    })
    await INSERT.into('my.matching.PurchaseOrders').entries({
      ID: poId, poNumber: 'PO-TST-002', vendor: 'Test Vendor',
      poDate: '2024-02-28', totalAmount: 500.00, currency: 'USD', status: 'Open'
    })

    const res = await POST('/matching/matchInvoice', { invoiceId: invId, purchaseOrderId: poId }).catch(e => e)
    const msg = res.response?.data?.error?.message || res.message || ''
    expect(msg).toMatch(/Unmatched/)
  })

  it('should reject when PO is already Matched', async () => {
    const invId = cds.utils.uuid()
    const poId  = cds.utils.uuid()

    await INSERT.into('my.matching.Invoices').entries({
      ID: invId, invoiceNumber: 'TST-003', supplier: 'Test Supplier',
      invoiceDate: '2024-03-01', amount: 750.00, currency: 'USD', status: 'Unmatched'
    })
    await INSERT.into('my.matching.PurchaseOrders').entries({
      ID: poId, poNumber: 'PO-TST-003', vendor: 'Test Vendor',
      poDate: '2024-02-28', totalAmount: 750.00, currency: 'USD', status: 'Matched'
    })

    const res = await POST('/matching/matchInvoice', { invoiceId: invId, purchaseOrderId: poId }).catch(e => e)
    const msg = res.response?.data?.error?.message || res.message || ''
    expect(msg).toMatch(/Open/)
  })

  it('should return 404 when invoice ID does not exist', async () => {
    const nonExistentId = cds.utils.uuid()
    const poId = cds.utils.uuid()

    await INSERT.into('my.matching.PurchaseOrders').entries({
      ID: poId, poNumber: 'PO-TST-004', vendor: 'Test Vendor',
      poDate: '2024-02-28', totalAmount: 200.00, currency: 'USD', status: 'Open'
    })

    const res = await POST('/matching/matchInvoice', { invoiceId: nonExistentId, purchaseOrderId: poId }).catch(e => e)
    const msg = res.response?.data?.error?.message || res.message || ''
    expect(msg).toMatch(/not found/)
  })
})
