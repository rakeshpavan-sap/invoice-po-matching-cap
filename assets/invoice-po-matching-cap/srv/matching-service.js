const cds = require('@sap/cds')

module.exports = class MatchingService extends cds.ApplicationService {
  async init() {
    const { Invoices, PurchaseOrders } = this.entities

    this.on('matchInvoice', async (req) => {
      const { invoiceId, purchaseOrderId } = req.data

      if (!invoiceId || !purchaseOrderId) {
        return req.reject(400, 'Both invoiceId and purchaseOrderId are required')
      }

      // Update invoice atomically — reject if not Unmatched
      const invoiceUpdated = await UPDATE(Invoices)
        .where({ ID: invoiceId, status: 'Unmatched' })
        .with({ status: 'Matched' })

      if (!invoiceUpdated) {
        console.log(`M3.missed: matchInvoice action rejected or failed, invoiceId=${invoiceId}, poId=${purchaseOrderId}`)
        const invoice = await SELECT.one.from(Invoices).where({ ID: invoiceId })
        if (!invoice) return req.reject(404, `Invoice ${invoiceId} not found`)
        return req.reject(409, 'Invoice is not in Unmatched status')
      }

      // Update PO atomically — reject if not Open
      const poUpdated = await UPDATE(PurchaseOrders)
        .where({ ID: purchaseOrderId, status: 'Open' })
        .with({ status: 'Matched' })

      if (!poUpdated) {
        await UPDATE(Invoices).where({ ID: invoiceId }).with({ status: 'Unmatched' })
        console.log(`M3.missed: matchInvoice action rejected or failed, invoiceId=${invoiceId}, poId=${purchaseOrderId}`)
        const po = await SELECT.one.from(PurchaseOrders).where({ ID: purchaseOrderId })
        if (!po) return req.reject(404, `Purchase Order ${purchaseOrderId} not found`)
        return req.reject(409, 'Purchase Order is not in Open status')
      }

      // Read back for confirmation message
      const [invoice, po] = await Promise.all([
        SELECT.one(['invoiceNumber']).from(Invoices).where({ ID: invoiceId }),
        SELECT.one(['poNumber']).from(PurchaseOrders).where({ ID: purchaseOrderId })
      ])

      // Insert match record using fully-qualified entity name (resolves FK columns)
      const matchId = cds.utils.uuid()
      await INSERT.into('my.matching.InvoiceMatches').entries({
        ID:               matchId,
        invoice_ID:       invoiceId,
        purchaseOrder_ID: purchaseOrderId,
        matchedBy:        req.user?.id || 'anonymous',
        matchedAt:        new Date().toISOString()
      })

      console.log(`M3.achieved: invoice matched to PO, matchId=${matchId}, invoiceId=${invoiceId}, poId=${purchaseOrderId}`)
      return `Invoice ${invoice.invoiceNumber} matched to PO ${po.poNumber}`
    })

    return super.init()
  }
}
