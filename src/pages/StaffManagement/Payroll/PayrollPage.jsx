import { useState } from 'react';
import { DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { StatCard } from '../../../components/common/Card/Card';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import ConfirmDialog from '../../../components/common/ConfirmDialog/ConfirmDialog';
import { useToast } from '../../../components/common/Toast/Toast';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const INIT_PAYROLL = [
  { id: 'PAY-001', name: 'Master Jin-Ho Kim',  role: 'Head Coach',      hours: 48, rate: 95, total: 4560, status: 'Paid',       payDate: '2026-08-01' },
  { id: 'PAY-002', name: 'Coach Min-Jun Park',  role: 'Coach',           hours: 40, rate: 65, total: 2600, status: 'Paid',       payDate: '2026-08-01' },
  { id: 'PAY-003', name: 'Coach Ji-Young Lee',  role: 'Coach',           hours: 36, rate: 60, total: 2160, status: 'Processing', payDate: null },
  { id: 'PAY-004', name: 'Coach Van Nguyen',    role: 'Coach',           hours: 32, rate: 60, total: 1920, status: 'Pending',    payDate: null },
  { id: 'PAY-005', name: 'Rachel Torres',       role: 'Finance Staff',   hours: 40, rate: 45, total: 1800, status: 'Paid',       payDate: '2026-08-01' },
  { id: 'PAY-006', name: 'David Osei',          role: 'Reception Staff', hours: 38, rate: 35, total: 1330, status: 'Pending',    payDate: null },
  { id: 'PAY-007', name: 'James Park',          role: 'Branch Manager',  hours: 45, rate: 75, total: 3375, status: 'Paid',       payDate: '2026-08-01' },
  { id: 'PAY-008', name: 'Linda Chen',          role: 'Branch Manager',  hours: 44, rate: 75, total: 3300, status: 'Processing', payDate: null },
];

const today = new Date().toISOString().split('T')[0];

const PayrollPage = () => {
  const toast = useToast();
  const [payroll, setPayroll]     = useState(INIT_PAYROLL);
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [confirmSingle, setConfirmSingle] = useState(null); // holds one entry

  const payOne = (id) => {
    setPayroll(prev => prev.map(p => p.id === id ? { ...p, status: 'Paid', payDate: today } : p));
    setConfirmSingle(null);
    toast('Payout processed successfully', 'success');
  };

  const processAll = () => {
    setPayroll(prev => prev.map(p =>
      p.status !== 'Paid' ? { ...p, status: 'Paid', payDate: today } : p
    ));
    setConfirmBulk(false);
    toast('All pending payroll processed successfully', 'success');
  };

  const totalPayroll  = payroll.reduce((s, p) => s + p.total, 0);
  const pendingPayout = payroll.filter(p => p.status !== 'Paid').reduce((s, p) => s + p.total, 0);
  const paidThisMonth = payroll.filter(p => p.status === 'Paid').reduce((s, p) => s + p.total, 0);
  const totalHours    = payroll.reduce((s, p) => s + p.hours, 0);
  const pendingCount  = payroll.filter(p => p.status !== 'Paid').length;

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payroll</h1>
          <p className="page-subtitle">August 2026 payroll cycle · {pendingCount} pending</p>
        </div>
        <Button
          variant="primary"
          disabled={pendingCount === 0}
          onClick={() => setConfirmBulk(true)}
        >
          <DollarSign size={15} />Process All Payroll
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Total Payroll"    value={formatCurrency(totalPayroll)}  icon={<DollarSign size={18}/>}   iconColor="green" />
        <StatCard label="Pending Payout"   value={formatCurrency(pendingPayout)} icon={<AlertCircle size={18}/>}  iconColor="amber" alert={pendingPayout > 0} />
        <StatCard label="Paid This Month"  value={formatCurrency(paidThisMonth)} icon={<CheckCircle size={18}/>}  iconColor="green" />
        <StatCard label="Total Staff Hours" value={totalHours}                   icon={<Clock size={18}/>}        iconColor="blue" />
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Staff Member</Th><Th>Role</Th><Th>Hours Logged</Th>
            <Th>Hourly Rate</Th><Th>Total Amount</Th><Th>Payout Status</Th>
            <Th>Payout Date</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {payroll.length === 0 ? <TableEmpty /> :
            payroll.map(p => (
              <tr key={p.id}>
                <Td><AthleteCell name={p.name} sub={p.id} /></Td>
                <Td muted>{p.role}</Td>
                <Td><span style={{ fontWeight: 600 }}>{p.hours}h</span></Td>
                <Td muted>{formatCurrency(p.rate)}/hr</Td>
                <Td><span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{formatCurrency(p.total)}</span></Td>
                <Td><StatusBadge status={p.status} showDot /></Td>
                <Td muted>{p.payDate ? formatDate(p.payDate) : '—'}</Td>
                <Td>
                  {p.status !== 'Paid' && (
                    <Button variant="secondary" size="xs" onClick={() => setConfirmSingle(p)}>
                      <DollarSign size={12} />Pay Now
                    </Button>
                  )}
                  {p.status === 'Paid' && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--success)', fontWeight: 600 }}>✓ Paid</span>
                  )}
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      {/* Bulk process confirmation */}
      <ConfirmDialog
        isOpen={confirmBulk}
        onClose={() => setConfirmBulk(false)}
        onConfirm={processAll}
        title="Process All Payroll"
        message={`This will mark all ${pendingCount} pending/processing entries as Paid (${formatCurrency(pendingPayout)} total). This action cannot be undone.`}
        confirmLabel="Process Payroll"
        confirmVariant="primary"
      />

      {/* Single pay confirmation */}
      <ConfirmDialog
        isOpen={!!confirmSingle}
        onClose={() => setConfirmSingle(null)}
        onConfirm={() => payOne(confirmSingle?.id)}
        title={`Pay ${confirmSingle?.name}`}
        message={`Process payout of ${formatCurrency(confirmSingle?.total || 0)} for ${confirmSingle?.name}?`}
        confirmLabel="Process Payout"
        confirmVariant="primary"
      />
    </div>
  );
};

export default PayrollPage;
