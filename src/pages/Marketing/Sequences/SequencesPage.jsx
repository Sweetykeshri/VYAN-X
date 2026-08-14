import { useState } from 'react';
import { Plus, Play, Pause, Edit2, Layers, ArrowDown, Trash2 } from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummySequences } from '../../../data/dummyMarketing';
import { SEQUENCE_TRIGGERS } from '../../../utils/constants';
import { formatDate } from '../../../utils/formatters';

const SEQUENCE_STEPS = {
  'SEQ-001': [
    { day: 0,  type: 'Email', action: 'Send welcome email with portal login' },
    { day: 1,  type: 'App',   action: 'Push: "Your profile is set up! Check your schedule"' },
    { day: 3,  type: 'Email', action: 'Send first training tips guide' },
    { day: 7,  type: 'SMS',   action: 'Check-in: "How was your first week?"' },
    { day: 14, type: 'Email', action: 'Send belt progression roadmap' },
  ],
  'SEQ-002': [
    { day: 3, type: 'Email', action: 'Send trial-to-paid benefits overview' },
    { day: 5, type: 'SMS',   action: '"Your trial ends in 2 days — secure your spot!"' },
    { day: 7, type: 'Email', action: 'Final trial conversion offer with discount' },
  ],
};

const TYPE_COLORS = { Email: 'var(--info)', SMS: 'var(--warning)', App: 'var(--success)' };

const EMPTY_SEQ = { name: '', trigger: 'New Enrollment', status: 'Active' };

const SequencesPage = () => {
  const toast = useToast();
  const [sequences, setSequences] = useState(dummySequences);
  const [activeSeq, setActiveSeq] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_SEQ);

  const toggleStatus = (id) => {
    setSequences(prev => prev.map(s => s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s));
    const seq = sequences.find(s => s.id === id);
    toast(`Sequence "${seq?.name}" ${seq?.status === 'Active' ? 'paused' : 'resumed'}`, 'success');
  };

  const openAdd = () => { setForm({ ...EMPTY_SEQ }); setEditTarget(null); setModalOpen(true); };

  const openEdit = (s, e) => {
    e.stopPropagation();
    setForm({ name: s.name, trigger: s.trigger, status: s.status });
    setEditTarget(s.id);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) { toast('Sequence name is required', 'error'); return; }
    if (editTarget) {
      setSequences(prev => prev.map(s => s.id === editTarget ? { ...s, ...form, lastUpdated: new Date().toISOString().split('T')[0] } : s));
      toast('Sequence updated', 'success');
    } else {
      setSequences(prev => [...prev, {
        ...form,
        id: `SEQ-${String(Date.now()).slice(-3)}`,
        steps: 0, sent: 0,
        lastUpdated: new Date().toISOString().split('T')[0],
      }]);
      toast(`Sequence "${form.name}" created`, 'success');
    }
    setModalOpen(false);
  };

  const f = (k) => ({ value: form[k] || '', onChange: e => setForm(p => ({ ...p, [k]: e.target.value })) });

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">Marketing Sequences</h1><p className="page-subtitle">Automated drip campaigns · {sequences.filter(s => s.status === 'Active').length} active</p></div>
        <Button onClick={openAdd}><Plus size={15} />New Sequence</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: activeSeq ? '1fr 380px' : '1fr', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {sequences.map(s => (
            <Card key={s.id} hoverable
              className={activeSeq?.id === s.id ? 'card--red-border' : ''}
              onClick={() => setActiveSeq(activeSeq?.id === s.id ? null : s)}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: 'var(--red-subtle)', border: '1px solid var(--red-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--red-primary)' }}>
                  <Layers size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{s.name}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>
                    Trigger: {s.trigger} · {s.steps} steps · {s.sent} sent
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>Updated: {formatDate(s.lastUpdated)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <StatusBadge status={s.status} size="sm" />
                  <Button variant="ghost" size="xs" iconOnly title={s.status === 'Active' ? 'Pause' : 'Resume'}
                    onClick={e => { e.stopPropagation(); toggleStatus(s.id); }}>
                    {s.status === 'Active' ? <Pause size={14} /> : <Play size={14} />}
                  </Button>
                  <Button variant="ghost" size="xs" iconOnly title="Edit sequence" onClick={e => openEdit(s, e)}>
                    <Edit2 size={14} />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Step viewer */}
        {activeSeq && (
          <Card>
            <CardHeader
              title={activeSeq.name}
              subtitle={`${activeSeq.steps} steps · ${activeSeq.trigger}`}
              action={<Button variant="ghost" size="xs" iconOnly title="Close" onClick={() => setActiveSeq(null)}><Layers size={14} /></Button>}
            />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {(SEQUENCE_STEPS[activeSeq.id] || [{ day: 0, type: 'Email', action: 'Step details not yet configured for this sequence.' }]).map((step, i, arr) => (
                <div key={i} style={{ width: '100%', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3)', background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', textAlign: 'left' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: TYPE_COLORS[step.type] ? `${TYPE_COLORS[step.type]}22` : 'var(--bg-card)', border: `1px solid ${TYPE_COLORS[step.type] || 'var(--border-primary)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 'var(--text-xs)', color: TYPE_COLORS[step.type] || 'var(--text-muted)', flexShrink: 0 }}>{step.type[0]}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 2 }}>Day {step.day}</div>
                      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', fontWeight: 500 }}>{step.action}</div>
                    </div>
                  </div>
                  {i < arr.length - 1 && <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-1) 0' }}><ArrowDown size={14} style={{ color: 'var(--text-muted)' }} /></div>}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Sequence' : 'New Sequence'} size="md"
        footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? 'Save Changes' : 'Create Sequence'}</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <InputField label="Sequence Name" name="seqName" required {...f('name')} placeholder="e.g. Trial Conversion Drip" />
          <SelectField label="Trigger Event" name="trigger" options={SEQUENCE_TRIGGERS} value={form.trigger} onChange={e => setForm(p => ({ ...p, trigger: e.target.value }))} hint="This sequence fires when this event occurs" />
          <SelectField label="Initial Status" name="status" options={['Active', 'Paused']} value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} />
        </div>
      </Modal>
    </div>
  );
};

export default SequencesPage;
