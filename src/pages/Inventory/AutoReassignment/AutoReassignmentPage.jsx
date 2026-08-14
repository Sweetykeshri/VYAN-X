import { useState } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle, Settings, Bell } from 'lucide-react';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog/ConfirmDialog';
import { Table, Th, Td, TableEmpty } from '../../../components/common/Table/Table';
import { SelectField } from '../../../components/forms/InputField/InputField';
import { Toggle } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyDevices } from '../../../data/dummyDevices';
import { dummyAthletes } from '../../../data/dummyAthletes';
import { formatDate } from '../../../utils/formatters';

const INIT_RULES = [
  { id: 1, name: 'Auto-Unassign on Lapse',         desc: 'Automatically unassign wearable band when athlete lifecycle becomes Lapsed',                        enabled: true,  trigger: 'Lifecycle → Lapsed' },
  { id: 2, name: 'Flag for Inspection on Return',  desc: 'Automatically flag returned devices for condition inspection before reissue',                       enabled: true,  trigger: 'Device Returned' },
  { id: 3, name: 'Notify Admin on Reassignment',   desc: 'Send admin notification when a device is automatically reassigned',                                 enabled: true,  trigger: 'Auto-Reassignment' },
  { id: 4, name: 'Mark Lost After 30 Days Unsynced',desc: 'Automatically mark unsynced device as lost after 30 days with no contact',                        enabled: false, trigger: 'No Sync 30+ Days' },
];

const AutoReassignmentPage = () => {
  const toast = useToast();
  const [rules, setRules] = useState(INIT_RULES);
  const [devices, setDevices] = useState(dummyDevices);

  // Assign modal
  const [assignDevice, setAssignDevice] = useState(null);
  const [selectedAthlete, setSelectedAthlete] = useState('');

  // Write-off confirm
  const [writeOffDevice, setWriteOffDevice] = useState(null);

  const reissueQueue = devices.filter(d => !d.athleteId && d.condition !== 'Damaged');
  const damagedList  = devices.filter(d => d.condition === 'Damaged');

  const toggle = (id) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    toast('Rule updated', 'success');
  };

  const handleNotifyStaff = () => toast('Staff notified — reissue queue ready', 'success');

  const handleAssign = () => {
    if (!selectedAthlete) { toast('Please select an athlete', 'error'); return; }
    const athlete = dummyAthletes.find(a => a.id === selectedAthlete);
    setDevices(prev => prev.map(d =>
      d.id === assignDevice.id
        ? { ...d, athleteId: athlete.id, athlete: athlete.name, branch: athlete.branch, assignedDate: new Date().toISOString().split('T')[0] }
        : d
    ));
    toast(`${assignDevice.bandId} assigned to ${athlete.name}`, 'success');
    setAssignDevice(null);
    setSelectedAthlete('');
  };

  const handleWriteOff = () => {
    setDevices(prev => prev.filter(d => d.id !== writeOffDevice.id));
    toast(`${writeOffDevice.bandId} written off and removed from inventory`, 'success');
    setWriteOffDevice(null);
  };

  const unassignedAthletes = dummyAthletes.filter(a =>
    !devices.find(d => d.athleteId === a.id) && a.lifecycle === 'Active'
  );

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div className="page-header">
        <div><h1 className="page-title">Auto-Reassignment</h1><p className="page-subtitle">Automated device lifecycle management rules</p></div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)' }}>
        <StatCard label="Devices Ready to Reissue" value={reissueQueue.length} icon={<RefreshCw size={18}/>} iconColor="green" />
        <StatCard label="Damaged / Pending Inspection" value={damagedList.length} icon={<AlertTriangle size={18}/>} iconColor="amber" />
        <StatCard label="Lapsed Auto-Unassigned" value={2} icon={<CheckCircle size={18}/>} iconColor="blue" delta="This month" />
        <StatCard label="Active Rules" value={rules.filter(r => r.enabled).length} icon={<Settings size={18}/>} iconColor="gray" />
      </div>

      {/* Rules */}
      <Card>
        <CardHeader title="Automation Rules" subtitle="Configure automatic device lifecycle behavior" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {rules.map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', border: `1px solid ${r.enabled ? 'var(--border-highlight)' : 'var(--border-primary)'}`, borderRadius: 'var(--radius-lg)', opacity: r.enabled ? 1 : 0.65, transition: 'all 0.2s' }}>
              <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: r.enabled ? 'var(--red-subtle)' : 'var(--bg-card)', border: `1px solid ${r.enabled ? 'var(--red-border)' : 'var(--border-primary)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: r.enabled ? 'var(--red-primary)' : 'var(--text-muted)', flexShrink: 0 }}>
                <RefreshCw size={16} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)', marginBottom: 3 }}>{r.name}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{r.desc}</div>
                <div style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', background: 'var(--bg-card)', border: '1px solid var(--border-primary)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>Trigger: {r.trigger}</span>
                </div>
              </div>
              <Toggle name={`rule_${r.id}`} checked={r.enabled} onChange={() => toggle(r.id)} />
            </div>
          ))}
        </div>
      </Card>

      {/* Reissue Queue */}
      <Card>
        <CardHeader
          title="Reissue Queue"
          subtitle="Devices available for reissue after inspection"
          action={<Button variant="secondary" size="sm" onClick={handleNotifyStaff}><Bell size={13} />Notify Staff</Button>}
        />
        {reissueQueue.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-muted)' }}>No devices in reissue queue.</div>
        ) : (
          <Table>
            <thead>
              <tr><Th>Band ID</Th><Th>Type</Th><Th>Condition</Th><Th>Branch</Th><Th>Battery</Th><Th>Actions</Th></tr>
            </thead>
            <tbody>
              {reissueQueue.map(d => (
                <tr key={d.id}>
                  <Td><span style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--success)', background: 'var(--success-bg)', padding: '2px 8px', borderRadius: 'var(--radius-sm)' }}>{d.bandId}</span></Td>
                  <Td muted>{d.type}</Td>
                  <Td><StatusBadge status={d.condition} size="sm" /></Td>
                  <Td muted>{d.branch}</Td>
                  <Td muted>{d.battery}%</Td>
                  <Td>
                    <Button variant="primary" size="xs" onClick={() => { setAssignDevice(d); setSelectedAthlete(''); }}>
                      <RefreshCw size={12} />Assign
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      {/* Lost/Damaged */}
      {damagedList.length > 0 && (
        <Card redBorder>
          <CardHeader title="Damaged Devices" subtitle="Devices flagged for investigation or write-off" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {damagedList.map(d => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3)', background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-md)' }}>
                <AlertTriangle size={16} style={{ color: 'var(--red-primary)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{d.bandId}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{d.branch} · Condition: {d.condition}</div>
                </div>
                <StatusBadge status={d.condition} />
                <Button variant="danger" size="xs" onClick={() => setWriteOffDevice(d)}>Write Off</Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Assign Modal */}
      {assignDevice && (
        <Modal isOpen={!!assignDevice} onClose={() => setAssignDevice(null)} title={`Assign ${assignDevice.bandId}`} size="sm"
          footer={<><Button variant="secondary" onClick={() => setAssignDevice(null)}>Cancel</Button><Button onClick={handleAssign}><RefreshCw size={13} />Assign Device</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ padding: 'var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              Device: <strong style={{ color: 'var(--text-primary)' }}>{assignDevice.bandId}</strong> · Condition: <strong>{assignDevice.condition}</strong>
            </div>
            <SelectField
              label="Assign to Athlete"
              name="athlete"
              required
              value={selectedAthlete}
              onChange={e => setSelectedAthlete(e.target.value)}
              placeholder="Select active athlete..."
              options={unassignedAthletes.map(a => ({ value: a.id, label: `${a.name} (${a.branch})` }))}
            />
          </div>
        </Modal>
      )}

      {/* Write-Off Confirm */}
      <ConfirmDialog
        isOpen={!!writeOffDevice}
        onClose={() => setWriteOffDevice(null)}
        onConfirm={handleWriteOff}
        title="Write Off Device"
        message={`Write off ${writeOffDevice?.bandId} and remove it from inventory permanently? This cannot be undone.`}
        confirmLabel="Write Off"
      />
    </div>
  );
};

export default AutoReassignmentPage;
