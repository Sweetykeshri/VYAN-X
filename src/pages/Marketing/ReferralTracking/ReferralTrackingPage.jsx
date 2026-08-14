import { useState } from 'react';
import { GitMerge, Users, TrendingUp, Gift } from 'lucide-react';
import { StatCard } from '../../../components/common/Card/Card';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Button from '../../../components/common/Button/Button';
import Modal from '../../../components/common/Modal/Modal';
import { TextareaField } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyReferrals } from '../../../data/dummyMarketing';
import { formatDate } from '../../../utils/formatters';

const ReferralTrackingPage = () => {
  const toast = useToast();
  const [referrals, setReferrals] = useState(dummyReferrals);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewNote, setReviewNote] = useState('');

  const issueReward = (id) => {
    setReferrals(prev => prev.map(r => r.id === id ? { ...r, rewardStatus: 'Issued' } : r));
    toast('Reward issued successfully', 'success');
  };

  const approveReward = () => {
    setReferrals(prev => prev.map(r => r.id === reviewTarget.id ? { ...r, rewardStatus: 'Approved' } : r));
    toast(`Referral reward approved for ${reviewTarget.referrer}`, 'success');
    setReviewTarget(null);
  };

  const rejectReward = () => {
    setReferrals(prev => prev.map(r => r.id === reviewTarget.id ? { ...r, rewardStatus: 'Rejected' } : r));
    toast(`Referral reward rejected`, 'success');
    setReviewTarget(null);
  };

  const converted = referrals.filter(r => r.conversionStatus === 'Converted').length;

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">Referral Tracking</h1><p className="page-subtitle">Monitor athlete referral performance and rewards</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Total Referrals"  value={referrals.length}  icon={<GitMerge size={18}/>}    iconColor="blue" />
        <StatCard label="Converted"        value={converted}         icon={<TrendingUp size={18}/>}  iconColor="green" />
        <StatCard label="Conversion Rate"  value={`${Math.round((converted / (referrals.length || 1)) * 100)}%`} icon={<Users size={18}/>} iconColor="red" />
        <StatCard label="Rewards Pending"  value={referrals.filter(r => r.rewardStatus === 'Pending').length} icon={<Gift size={18}/>} iconColor="amber" />
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Referral Source</Th><Th>Referrer</Th><Th>Referred Athlete</Th>
            <Th>Date</Th><Th>Conversion</Th><Th>Reward Status</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {referrals.length === 0 ? <TableEmpty /> :
            referrals.map(r => (
              <tr key={r.id}>
                <Td muted>{r.source}</Td>
                <Td><AthleteCell name={r.referrer} /></Td>
                <Td><AthleteCell name={r.referredAthlete} /></Td>
                <Td muted>{formatDate(r.date)}</Td>
                <Td><StatusBadge status={r.conversionStatus} showDot /></Td>
                <Td><StatusBadge status={r.rewardStatus} /></Td>
                <Td>
                  {r.rewardStatus === 'Approved' && (
                    <Button variant="success" size="xs" onClick={() => issueReward(r.id)}><Gift size={12} />Issue Reward</Button>
                  )}
                  {r.rewardStatus === 'Pending' && (
                    <Button variant="secondary" size="xs" onClick={() => { setReviewTarget(r); setReviewNote(''); }}>Review</Button>
                  )}
                  {r.rewardStatus === 'Issued' && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--success)', fontWeight: 600 }}>✓ Issued</span>
                  )}
                  {r.rewardStatus === 'Rejected' && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Rejected</span>
                  )}
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      {/* Review Modal */}
      {reviewTarget && (
        <Modal isOpen={!!reviewTarget} onClose={() => setReviewTarget(null)} title="Review Referral Reward" size="sm"
          footer={
            <>
              <Button variant="danger" onClick={rejectReward}>Reject</Button>
              <Button variant="secondary" onClick={() => setReviewTarget(null)}>Cancel</Button>
              <Button variant="success" onClick={approveReward}><Gift size={13} />Approve Reward</Button>
            </>
          }>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {[
              ['Referrer', reviewTarget.referrer],
              ['Referred Athlete', reviewTarget.referredAthlete],
              ['Source', reviewTarget.source],
              ['Date', formatDate(reviewTarget.date)],
              ['Conversion', reviewTarget.conversionStatus],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
            <TextareaField label="Review Notes (optional)" name="note" value={reviewNote} onChange={e => setReviewNote(e.target.value)} rows={3} placeholder="Add notes about this referral..." />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ReferralTrackingPage;
