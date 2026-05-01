import { useState, useEffect, useCallback } from 'react'
import {
  ThemeProvider,
  ShellBar,
  TabContainer,
  Tab,
  Table,
  TableHeaderRow,
  TableHeaderCell,
  TableRow,
  TableCell,
  TableSelectionSingle,
  Button,
  MessageStrip,
  Input,
  FlexBox,
  Tag,
} from '@ui5/webcomponents-react'
import '@ui5/webcomponents-icons/dist/activity-2.js'
import '@ui5/webcomponents-icons/dist/accept.js'
import '@ui5/webcomponents-icons/dist/error.js'
import './App.css'

const BASE = '/matching'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString()
}

function formatAmount(amount, currency) {
  if (amount == null) return ''
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(amount)
}

function StatusTag({ status }) {
  const colorMap = { Unmatched: '8', Matched: '5', Open: '6' }
  return <Tag colorScheme={colorMap[status] || '1'}>{status}</Tag>
}

// ── Unmatched Invoices Tab ──────────────────────────────────────────────────

function InvoicesTab({ selectedId, onSelectionChange, refreshKey }) {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BASE}/Invoices?$filter=status eq 'Unmatched'`)
      const data = await res.json()
      setInvoices(data.value || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  const filtered = invoices.filter(inv =>
    !search ||
    inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
    inv.supplier?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="tab-content">
      <FlexBox alignItems="Center" style={{ marginBottom: '0.75rem' }}>
        <Input
          placeholder="Search by Invoice # or Supplier"
          value={search}
          onInput={e => setSearch(e.target.value)}
          style={{ width: '320px' }}
        />
      </FlexBox>
      <Table
        loading={loading}
        noDataText="No unmatched invoices found"
        headerRow={
          <TableHeaderRow>
            <TableHeaderCell width="160px">Invoice #</TableHeaderCell>
            <TableHeaderCell width="200px">Supplier</TableHeaderCell>
            <TableHeaderCell width="120px">Date</TableHeaderCell>
            <TableHeaderCell width="140px">Amount</TableHeaderCell>
            <TableHeaderCell width="100px">Status</TableHeaderCell>
          </TableHeaderRow>
        }
        features={
          <TableSelectionSingle
            slot="features"
            selected={selectedId || ''}
            onChange={e => onSelectionChange(e.target.selected || null)}
          />
        }
      >
        {filtered.map(inv => (
          <TableRow key={inv.ID} row-key={inv.ID}>
            <TableCell>{inv.invoiceNumber}</TableCell>
            <TableCell>{inv.supplier}</TableCell>
            <TableCell>{formatDate(inv.invoiceDate)}</TableCell>
            <TableCell>{formatAmount(inv.amount, inv.currency)}</TableCell>
            <TableCell><StatusTag status={inv.status} /></TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  )
}

// ── Open Purchase Orders Tab ────────────────────────────────────────────────

function PurchaseOrdersTab({ selectedId, onSelectionChange, refreshKey }) {
  const [pos, setPos] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BASE}/PurchaseOrders?$filter=status eq 'Open'`)
      const data = await res.json()
      setPos(data.value || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  const filtered = pos.filter(po =>
    !search ||
    po.poNumber?.toLowerCase().includes(search.toLowerCase()) ||
    po.vendor?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="tab-content">
      <FlexBox alignItems="Center" style={{ marginBottom: '0.75rem' }}>
        <Input
          placeholder="Search by PO # or Vendor"
          value={search}
          onInput={e => setSearch(e.target.value)}
          style={{ width: '320px' }}
        />
      </FlexBox>
      <Table
        loading={loading}
        noDataText="No open purchase orders found"
        headerRow={
          <TableHeaderRow>
            <TableHeaderCell width="160px">PO #</TableHeaderCell>
            <TableHeaderCell width="200px">Vendor</TableHeaderCell>
            <TableHeaderCell width="120px">Date</TableHeaderCell>
            <TableHeaderCell width="140px">Total Amount</TableHeaderCell>
            <TableHeaderCell width="100px">Status</TableHeaderCell>
          </TableHeaderRow>
        }
        features={
          <TableSelectionSingle
            slot="features"
            selected={selectedId || ''}
            onChange={e => onSelectionChange(e.target.selected || null)}
          />
        }
      >
        {filtered.map(po => (
          <TableRow key={po.ID} row-key={po.ID}>
            <TableCell>{po.poNumber}</TableCell>
            <TableCell>{po.vendor}</TableCell>
            <TableCell>{formatDate(po.poDate)}</TableCell>
            <TableCell>{formatAmount(po.totalAmount, po.currency)}</TableCell>
            <TableCell><StatusTag status={po.status} /></TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  )
}

// ── Match History Tab ───────────────────────────────────────────────────────

function MatchHistoryTab({ refreshKey }) {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BASE}/InvoiceMatches?$orderby=matchedAt desc`)
      const data = await res.json()
      setMatches(data.value || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load, refreshKey])

  return (
    <div className="tab-content">
      <Table
        loading={loading}
        noDataText="No matches recorded yet"
        headerRow={
          <TableHeaderRow>
            <TableHeaderCell width="160px">Invoice #</TableHeaderCell>
            <TableHeaderCell width="160px">PO #</TableHeaderCell>
            <TableHeaderCell width="160px">Matched By</TableHeaderCell>
            <TableHeaderCell width="200px">Matched At</TableHeaderCell>
          </TableHeaderRow>
        }
      >
        {matches.map(m => (
          <TableRow key={m.ID}>
            <TableCell>{m.invoiceNumber}</TableCell>
            <TableCell>{m.poNumber}</TableCell>
            <TableCell>{m.matchedBy}</TableCell>
            <TableCell>{m.matchedAt ? new Date(m.matchedAt).toLocaleString() : ''}</TableCell>
          </TableRow>
        ))}
      </Table>
    </div>
  )
}

// ── App Root ────────────────────────────────────────────────────────────────

export default function App() {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null)
  const [selectedPoId, setSelectedPoId] = useState(null)
  const [message, setMessage] = useState(null)
  const [matching, setMatching] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const canMatch = !!selectedInvoiceId && !!selectedPoId

  async function handleMatch() {
    if (!canMatch) return
    setMatching(true)
    setMessage(null)
    try {
      const res = await fetch(`${BASE}/matchInvoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: selectedInvoiceId, purchaseOrderId: selectedPoId }),
      })
      const body = await res.json()
      if (!res.ok) {
        setMessage({ text: body?.error?.message || 'Match failed', design: 'Negative' })
      } else {
        setMessage({ text: body?.value || 'Match successful', design: 'Positive' })
        setSelectedInvoiceId(null)
        setSelectedPoId(null)
        setRefreshKey(k => k + 1)
      }
    } catch (err) {
      setMessage({ text: `Network error: ${err.message}`, design: 'Negative' })
    } finally {
      setMatching(false)
    }
  }

  return (
    <ThemeProvider>
      <div className="app-shell">
        <ShellBar primaryTitle="Invoice ↔ PO Matching" secondaryTitle="Accounts Payable" />
        <div className="app-body">
          {message && (
            <MessageStrip
              design={message.design}
              onClose={() => setMessage(null)}
              style={{ marginBottom: '1rem' }}
            >
              {message.text}
            </MessageStrip>
          )}

          <div className="match-toolbar">
            <FlexBox alignItems="Center" style={{ gap: '1rem' }}>
              {selectedInvoiceId
                ? <Tag colorScheme="8">✓ Invoice selected</Tag>
                : <Tag colorScheme="1">No invoice selected</Tag>}
              {selectedPoId
                ? <Tag colorScheme="6">✓ PO selected</Tag>
                : <Tag colorScheme="1">No PO selected</Tag>}
              <Button
                design="Emphasized"
                disabled={!canMatch || matching}
                onClick={handleMatch}
              >
                {matching ? 'Matching…' : 'Match Invoice to PO'}
              </Button>
              {(selectedInvoiceId || selectedPoId) && (
                <Button
                  design="Transparent"
                  onClick={() => { setSelectedInvoiceId(null); setSelectedPoId(null) }}
                >
                  Clear Selection
                </Button>
              )}
            </FlexBox>
          </div>

          <TabContainer>
            <Tab text="Unmatched Invoices">
              <InvoicesTab
                selectedId={selectedInvoiceId}
                onSelectionChange={setSelectedInvoiceId}
                refreshKey={refreshKey}
              />
            </Tab>
            <Tab text="Open Purchase Orders">
              <PurchaseOrdersTab
                selectedId={selectedPoId}
                onSelectionChange={setSelectedPoId}
                refreshKey={refreshKey}
              />
            </Tab>
            <Tab text="Match History">
              <MatchHistoryTab refreshKey={refreshKey} />
            </Tab>
          </TabContainer>
        </div>
      </div>
    </ThemeProvider>
  )
}
