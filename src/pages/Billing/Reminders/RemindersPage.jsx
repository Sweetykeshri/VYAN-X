import { useState } from 'react';
import { Bell, Mail, MessageSquare, Smartphone, Plus, Trash2 } from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, Toggle, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';

const INIT_RULES = [
  { id: 1, label: 'Early Reminder',       desc: 'Send reminder 7 days before due date',  timing: -7, channel: 'Email',              template: 'Payment Reminder',    enabled: true },
  { id: 2, label: 'Due Date Reminder',    desc: 'Send reminder on due date',              timing: 0,  channel: 'Email & SMS',        template: 'Payment Due Today',   enabled: true },
  { id: 3, label: 'First Overdue Notice', desc: 'Send notice 3 days after due date',      timing: 3,  channel: 'Email',              template: 'Payment Overdue',     enabled: true },
  { id: 4, label: 'Second Overdue Notice',desc: 'Send notice 7 days after due date',      timing: 7,  channel: 'Email & SMS & App',  template: 'Final Overdue Notice',enabled: true },
  { id: 5, label: 'Escalation Alert',     desc: 'Alert admin 14 days after due date',     timing: 14, channel: 'App Notification',   template: 'Admin Escalation',    enabled: false },
];

const CHANNEL_OPTS = ['Email', 'SMS', 'App Notification', 'Email & SMS', 'Email & SMS & App'];
const TEMPLATE_OPTS = ['Payment Reminder', 'Payment Due Today', 'Payment Overdue', 'Final Overdue Notice', 'Admin Escalation'];
const CHANNEL_ICONS = { Email: Mail, SMS: MessageSquare, 'App Notification': Smartphone, 'Email & SMS': Mail, 'Email & SMS & App': Bell };

const EMPTY_RULE = { label: '', desc: '', timing: 0, channel: 'Email', template: 'Payment Reminder', enabled: true };

const RemindersPage = () => {
  const toast = useToast();
  const [rules, setRules] = useState(INIT_RULES);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_RULE);

  const toggle = (id) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    toast('Rule updated', 'success');
  };

  const openAdd = () => { setForm({ ...EMPTY_RULE }); setEditTarget(null); setModalOpen(true); };
  const openEdit = (r) => { setForm({ ...r }); setEditTarget(r.id); setModalOpen(true); };

  const handleSave = () => {
    if (!form.label.trim()) { toast('Rule name is required', 'error'); return; }
    if (editTarget) {
      setRules(prev => prev.map(r => r.id === editTarget ? { ...r, ...form } : r));
      toast('Reminder rule updated', 'success');
    } else {
      setRules(prev => [...prev, { ...form, id: Date.now(), timing: Number(form.timing) }]);
      toast('Reminder rule added', 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    setRules(prev => prev.filter(r => r.id !== id));
    toast('Rule deleted', 'success');
  };

  const f = (k) => ({ value: String(form[k] ?? ''), onChange: e => setForm(p => ({ ...p, [k]: e.target.value })) });

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Payment Reminders</h1><p className="page-subtitle">Automate payment follow-up communications · {rules.filter(r => r.enabled).length} active rules</p></div>
        <Button onClick={openAdd}><Plus size={15} />Add Rule</Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {rules.map(r => {
          const Icon = CHANNEL_ICONS[r.channel] || Bell;
          return (
            <Card key={r.id} style={{ opacity: r.enabled ? 1 : 0.6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: r.enabled ? 'var(--red-subtle)' : 'var(--bg-elevated)', border: `1px solid ${r.enabled ? 'var(--red-border)' : 'var(--border-primary)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: r.enabled ? 'var(--red-primary)' : 'var(--text-muted)' }}>
                  <Icon size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 2 }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{r.label}</span>
                    {r.timing < 0 && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--info)', background: 'var(--info-bg)', padding: '1px 8px', borderRadius: 'var(--radius-full)', border: '1px solid var(--info-border)' }}>Before Due</span>}
                    {r.timing > 0 && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--red-primary)', background: 'var(--red-subtle)', padding: '1px 8px', borderRadius: 'var(--radius-full)', border: '1px solid var(--red-border)' }}>Overdue +{r.timing}d</span>}
                    {r.timing === 0 && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--warning)', background: 'var(--warning-bg)', padding: '1px 8px', borderRadius: 'var(--radius-full)', border: '1px solid var(--warning-border)' }}>On Due Date</span>}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{r.desc}</div>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Channel</div>
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)' }}>{r.channel}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Template</div>
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)' }}>{r.template}</div>
                  </div>
                  <Button variant="ghost" size="xs" iconOnly title="Edit rule" onClick={() => openEdit(r)}><Plus size={13} style={{ transform: 'rotate(45deg)' }} /></Button>
                  <Button variant="ghost" size="xs" iconOnly title="Delete rule" onClick={() => handleDelete(r.id)}><Trash2 size={13} /></Button>
                  <Toggle name={`rule_${r.id}`} checked={r.enabled} onChange={() => toggle(r.id)} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Channels overview */}
      <Card style={{ marginTop: 'var(--space-5)' }}>
        <CardHeader title="Notification Channels" subtitle="Active outreach methods" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 'var(--space-4)' }}>
          {[{ icon: Mail, label: 'Email', desc: 'SendGrid integration' }, { icon: MessageSquare, label: 'SMS', desc: 'Twilio integration' }, { icon: Smartphone, label: 'App Push', desc: 'Firebase Cloud Messaging' }].map(c => (
            <div key={c.label} style={{ padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-primary)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}><c.icon size={16} /></div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{c.label}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Reminder Rule' : 'Add Reminder Rule'} size="md"
        footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? 'Save Changes' : 'Add Rule'}</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <InputField label="Rule Name" name="label" required {...f('label')} placeholder="e.g. Second Overdue Notice" />
          <InputField label="Description" name="desc" {...f('desc')} placeholder="Brief description of when this fires" />
          <FormRow>
            <InputField label="Timing (days relative to due date)" name="timing" type="number" {...f('timing')} hint="Negative = before due, 0 = on due date, positive = after due" />
            <SelectField label="Channel" name="channel" options={CHANNEL_OPTS} value={form.channel} onChange={e => setForm(p => ({ ...p, channel: e.target.value }))} />
          </FormRow>
          <SelectField label="Email / SMS Template" name="template" options={TEMPLATE_OPTS} value={form.template} onChange={e => setForm(p => ({ ...p, template: e.target.value }))} />
          <Toggle name="ruleEnabled" label="Enable this rule immediately" checked={!!form.enabled} onChange={e => setForm(p => ({ ...p, enabled: e.target.checked }))} />
        </div>
      </Modal>
    </div>
  );
};

export default RemindersPage;
