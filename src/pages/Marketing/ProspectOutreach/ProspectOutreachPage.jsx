import { useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { TextareaField, SelectField } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyProspectLeads } from '../../../data/dummyMarketing';
import { formatDate } from '../../../utils/formatters';

/* Static sequence options — Sequences page removed; kept here for the outreach contact modal */
const ACTIVE_SEQUENCES = [
  { value: 'Onboarding Drip',            label: 'Onboarding Drip' },
  { value: 'Trial-to-Paid Nudge',        label: 'Trial-to-Paid Nudge' },
  { value: 'Referral Trigger',           label: 'Referral Trigger' },
  { value: 'Lapsed Athlete Follow-up',   label: 'Lapsed Athlete Follow-up' },
  { value: 'Belt Promotion Celebration', label: 'Belt Promotion Celebration' },
];

const ProspectOutreachPage = () => {
  const toast = useToast();
  const [leads, setLeads] = useState(dummyProspectLeads);
  const [contactTarget, setContactTarget] = useState(null);
  const [contactForm, setContactForm] = useState({ channel: 'Email', message: '', sequence: '' });

  const handleContact = () => {
    if (!contactForm.message.trim()) { toast('Message is required', 'error'); return; }
    setLeads(prev => prev.map(l =>
      l.id === contactTarget.id
        ? { ...l, outreachStatus: 'Contacted', lastContact: new Date().toISOString().split('T')[0], sequence: contactForm.sequence || l.sequence }
        : l
    ));
    toast(`Outreach message sent to ${contactTarget.name}`, 'success');
    setContactTarget(null);
  };

  const openContact = (lead) => {
    setContactTarget(lead);
    setContactForm({ channel: 'Email', message: `Hi, we are reaching out from VYAN-X Taekwondo AI regarding your performance at recent tournaments. We would love to discuss an opportunity to train with our academy.`, sequence: lead.sequence || '' });
  };

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">Prospect Outreach</h1><p className="page-subtitle">Recruitment leads from the Prospect Ledger · {leads.filter(l => l.outreachStatus === 'Contacted').length} contacted</p></div>
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Prospect</Th><Th>Source Coach</Th><Th>Current Academy</Th>
            <Th>Priority</Th><Th>Assigned Sequence</Th><Th>Outreach Status</Th>
            <Th>Last Contact</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {leads.length === 0 ? <TableEmpty message="No prospects in outreach queue." /> :
            leads.map(l => (
              <tr key={l.id}>
                <Td><AthleteCell name={l.name} /></Td>
                <Td muted>{l.sourceCoach}</Td>
                <Td muted>{l.academy}</Td>
                <Td><StatusBadge status={l.priority} size="sm" /></Td>
                <Td muted>{l.sequence || <span style={{ color: 'var(--text-muted)' }}>—</span>}</Td>
                <Td><StatusBadge status={l.outreachStatus} showDot /></Td>
                <Td muted>{l.lastContact ? formatDate(l.lastContact) : '—'}</Td>
                <Td>
                  <Button variant="primary" size="xs" onClick={() => openContact(l)}>
                    <Send size={12} />{l.outreachStatus === 'Contacted' ? 'Follow Up' : 'Contact'}
                  </Button>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      {/* Contact Modal */}
      {contactTarget && (
        <Modal isOpen={!!contactTarget} onClose={() => setContactTarget(null)} title={`Contact — ${contactTarget.name}`} size="md"
          footer={<><Button variant="secondary" onClick={() => setContactTarget(null)}>Cancel</Button><Button onClick={handleContact}><Send size={13} />Send Message</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              Sending to: <strong style={{ color: 'var(--text-primary)' }}>{contactTarget.name}</strong> · {contactTarget.academy} · Priority: <StatusBadge status={contactTarget.priority} size="sm" />
            </div>
            <SelectField
              label="Channel"
              name="channel"
              options={['Email', 'SMS', 'WhatsApp']}
              value={contactForm.channel}
              onChange={e => setContactForm(p => ({ ...p, channel: e.target.value }))}
            />
            <SelectField
              label="Assign to Sequence (optional)"
              name="sequence"
              placeholder="No sequence — manual outreach"
              options={ACTIVE_SEQUENCES}
              value={contactForm.sequence}
              onChange={e => setContactForm(p => ({ ...p, sequence: e.target.value }))}
            />
            <TextareaField
              label="Message"
              name="msg"
              required
              value={contactForm.message}
              onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))}
              rows={5}
              hint={`${contactForm.message.length} characters`}
            />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ProspectOutreachPage;
