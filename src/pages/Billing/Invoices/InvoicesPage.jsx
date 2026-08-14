import { useState } from 'react';
import { Eye, Download, DollarSign, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { Table, Th, Td, TableActions, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Pagination from '../../../components/common/Pagination/Pagination';
import { StatCard } from '../../../components/common/Card/Card';
import Modal from '../../../components/common/Modal/Modal';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyInvoices } from '../../../data/dummyInvoices';
import { INVOICE_STATUSES, ITEMS_PER_PAGE } from '../../../utils/constants';
import { filterBySearch, paginateData, getTotalPages } from '../../../utils/helpers';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import './InvoicesPage.css';

const InvoicesPage = () => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('All');
  const [page, setPage] = useState(1);
  const [viewInvoice, setViewInvoice] = useState(null);

  const filtered = filterBySearch(dummyInvoices, search, ['id', 'athlete', 'branch'])
    .filter(i => statusF === 'All' || i.status === statusF);
  const paginated = paginateData(filtered, page, ITEMS_PER_PAGE);

  const total   = dummyInvoices.reduce((s, i) => s + i.amount, 0);
  const paid    = dummyInvoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const overdue = dummyInvoices.filter(i => i.status === 'Overdue').length;
  const failed  = dummyInvoices.filter(i => i.status === 'Failed').length;

  const handleDownload = (inv) => {
    // In production this would generate a real PDF; here we simulate it
    toast(`Invoice ${inv.id} downloaded as PDF`, 'success');
  };

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Invoices</h1><p className="page-subtitle">{dummyInvoices.length} total invoices</p></div>
        <SearchBar value={search} onChange={v => { setSearch(v); setPage(1); }} placeholder="Search invoices..." />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Total Invoiced"   value={formatCurrency(total)}  icon={<DollarSign size={18}/>}   iconColor="green" />
        <StatCard label="Collected"        value={formatCurrency(paid)}   icon={<CheckCircle size={18}/>}  iconColor="green" />
        <StatCard label="Overdue"          value={overdue}                icon={<AlertTriangle size={18}/>} iconColor="amber" alert />
        <StatCard label="Failed Payments"  value={failed}                 icon={<XCircle size={18}/>}      iconColor="red" alert />
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
        {['All', ...INVOICE_STATUSES].map(s => (
          <button key={s} className={`filter-pill ${statusF === s ? 'filter-pill--active' : ''}`} onClick={() => { setStatusF(s); setPage(1); }}>{s}</button>
        ))}
      </div>

      <Table>
        <thead>
          <tr><Th>Invoice #</Th><Th>Athlete</Th><Th>Branch</Th><Th>Plan</Th><Th>Amount</Th><Th>Due Date</Th><Th>Status</Th><Th>Actions</Th></tr>
        </thead>
        <tbody>
          {paginated.length === 0 ? <TableEmpty /> :
            paginated.map(inv => (
              <tr key={inv.id}>
                <Td><span style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{inv.id}</span></Td>
                <Td><AthleteCell name={inv.athlete} sub={inv.athleteId} /></Td>
                <Td muted>{inv.branch}</Td>
                <Td muted>{inv.plan}</Td>
                <Td><span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(inv.amount)}</span></Td>
                <Td muted>{formatDate(inv.dueDate)}</Td>
                <Td><StatusBadge status={inv.status} showDot /></Td>
                <Td>
                  <TableActions>
                    <Button variant="ghost" size="xs" iconOnly title="View Invoice" onClick={() => setViewInvoice(inv)}><Eye size={14} /></Button>
                    <Button variant="ghost" size="xs" iconOnly title="Download PDF" onClick={() => handleDownload(inv)}><Download size={14} /></Button>
                  </TableActions>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>
      <Pagination currentPage={page} totalPages={getTotalPages(filtered.length, ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      {/* ── Invoice Detail Modal ── */}
      {viewInvoice && (
        <Modal isOpen={!!viewInvoice} onClose={() => setViewInvoice(null)} title={`Invoice ${viewInvoice.id}`} size="md"
          footer={<><Button variant="secondary" onClick={() => setViewInvoice(null)}>Close</Button><Button onClick={() => { handleDownload(viewInvoice); setViewInvoice(null); }}><Download size={14} />Download PDF</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {/* Status banner */}
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: viewInvoice.status === 'Paid' ? 'var(--success-bg)' : viewInvoice.status === 'Overdue' || viewInvoice.status === 'Failed' ? 'var(--error-bg)' : 'var(--warning-bg)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>{formatCurrency(viewInvoice.amount)}</span>
              <StatusBadge status={viewInvoice.status} />
            </div>
            {[
              ['Invoice Number', viewInvoice.id],
              ['Athlete', viewInvoice.athlete],
              ['Athlete ID', viewInvoice.athleteId],
              ['Branch', viewInvoice.branch],
              ['Plan', viewInvoice.plan],
              ['Amount', formatCurrency(viewInvoice.amount)],
              ['Due Date', formatDate(viewInvoice.dueDate)],
              ['Paid Date', viewInvoice.paidDate ? formatDate(viewInvoice.paidDate) : '—'],
              ['Payment Method', viewInvoice.method || '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default InvoicesPage;
