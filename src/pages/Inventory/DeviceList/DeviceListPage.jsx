import { useState } from 'react';
import { Cpu, Battery, Wifi, WifiOff, AlertCircle, Edit2 } from 'lucide-react';
import { Table, Th, Td, TableActions, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import { StatCard } from '../../../components/common/Card/Card';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyDevices } from '../../../data/dummyDevices';
import { dummyAthletes } from '../../../data/dummyAthletes';
import { filterBySearch } from '../../../utils/helpers';
import { formatDateTime } from '../../../utils/formatters';
import { DEVICE_CONDITIONS } from '../../../utils/constants';
import './DeviceListPage.css';

const DEVICE_TYPES = ['Performance Band', 'Heart Monitor Band', 'Motion Sensor'];

const BatteryBar = ({ level }) => {
  const color = level > 50 ? 'var(--success)' : level > 20 ? 'var(--warning)' : 'var(--red-primary)';
  return (
    <div className="battery-bar">
      <div className="battery-bar__track">
        <div className="battery-bar__fill" style={{ width: `${level}%`, background: color }} />
      </div>
      <span className="battery-bar__label" style={{ color }}>{level}%</span>
    </div>
  );
};

const SyncIcon = ({ status }) => {
  if (status === 'Synced')  return <Wifi size={14} style={{ color: 'var(--success)' }} />;
  if (status === 'Offline') return <WifiOff size={14} style={{ color: 'var(--text-muted)' }} />;
  if (status === 'Error')   return <AlertCircle size={14} style={{ color: 'var(--red-primary)' }} />;
  return <Wifi size={14} style={{ color: 'var(--warning)' }} />;
};

const DeviceListPage = () => {
  const toast = useToast();
  const [devices, setDevices] = useState(dummyDevices);
  const [search, setSearch] = useState('');
  const [syncF, setSyncF] = useState('All');
  const [editDevice, setEditDevice] = useState(null);
  const [editForm, setEditForm] = useState({});

  const filtered = filterBySearch(devices, search, ['bandId', 'athlete', 'type', 'condition'])
    .filter(d => syncF === 'All' || d.syncStatus === syncF);

  const assigned   = devices.filter(d => d.athleteId).length;
  const available  = devices.filter(d => !d.athleteId && d.condition !== 'Damaged').length;
  const lowBattery = devices.filter(d => d.battery < 20).length;
  const errors     = devices.filter(d => d.syncStatus === 'Error').length;

  const openEdit = (d) => {
    setEditForm({ ...d, athleteName: d.athlete });
    setEditDevice(d);
  };

  const saveEdit = () => {
    setDevices(prev => prev.map(d =>
      d.id === editDevice.id
        ? { ...d, type: editForm.type, condition: editForm.condition, branch: editForm.branch, battery: Number(editForm.battery) }
        : d
    ));
    setEditDevice(null);
    toast(`Device ${editDevice.bandId} updated`, 'success');
  };

  const ef = (k) => ({ value: String(editForm[k] ?? ''), onChange: e => setEditForm(p => ({ ...p, [k]: e.target.value })) });

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Device Inventory</h1><p className="page-subtitle">{devices.length} devices total</p></div>
        <SearchBar value={search} onChange={setSearch} placeholder="Search devices..." />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Assigned"    value={assigned}   icon={<Cpu size={18}/>}         iconColor="green" />
        <StatCard label="Available"   value={available}  icon={<Cpu size={18}/>}         iconColor="blue" />
        <StatCard label="Low Battery" value={lowBattery} icon={<Battery size={18}/>}     iconColor="amber" alert={lowBattery > 0} />
        <StatCard label="Sync Errors" value={errors}     icon={<AlertCircle size={18}/>} iconColor="red"   alert={errors > 0} />
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
        {['All', 'Synced', 'Syncing', 'Offline', 'Error'].map(s => (
          <button key={s} className={`filter-pill ${syncF === s ? 'filter-pill--active' : ''}`} onClick={() => setSyncF(s)}>{s}</button>
        ))}
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Device / Band ID</Th><Th>Type</Th><Th>Assigned Athlete</Th>
            <Th>Battery</Th><Th>Sync Status</Th><Th>Last Sync</Th>
            <Th>Condition</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? <TableEmpty /> :
            filtered.map(d => (
              <tr key={d.id}>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-md)', background: 'var(--red-subtle)', border: '1px solid var(--red-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Cpu size={14} style={{ color: 'var(--red-primary)' }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{d.bandId}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{d.id}</div>
                    </div>
                  </div>
                </Td>
                <Td muted>{d.type}</Td>
                <Td>
                  {d.athlete !== 'Unassigned'
                    ? <AthleteCell name={d.athlete} sub={d.branch} />
                    : <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Unassigned</span>}
                </Td>
                <Td><BatteryBar level={d.battery} /></Td>
                <Td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <SyncIcon status={d.syncStatus} />
                    <StatusBadge status={d.syncStatus} size="sm" />
                  </div>
                </Td>
                <Td muted>{d.lastSync ? formatDateTime(d.lastSync) : '—'}</Td>
                <Td><StatusBadge status={d.condition} size="sm" /></Td>
                <Td>
                  <TableActions>
                    <Button variant="ghost" size="xs" iconOnly title="Edit device" onClick={() => openEdit(d)}><Edit2 size={14} /></Button>
                  </TableActions>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      {/* Edit Device Modal */}
      {editDevice && (
        <Modal isOpen={!!editDevice} onClose={() => setEditDevice(null)} title={`Edit Device — ${editDevice.bandId}`} size="md"
          footer={<><Button variant="secondary" onClick={() => setEditDevice(null)}>Cancel</Button><Button onClick={saveEdit}>Save Changes</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>{editDevice.bandId}</strong> · {editDevice.id} · Currently assigned to: <strong style={{ color: 'var(--text-primary)' }}>{editDevice.athlete}</strong>
            </div>
            <FormRow>
              <SelectField label="Device Type" name="type" options={DEVICE_TYPES} value={editForm.type || ''} onChange={e => setEditForm(p => ({ ...p, type: e.target.value }))} />
              <SelectField label="Condition" name="condition" options={DEVICE_CONDITIONS} value={editForm.condition || ''} onChange={e => setEditForm(p => ({ ...p, condition: e.target.value }))} />
            </FormRow>
            <FormRow>
              <InputField label="Branch" name="branch" {...ef('branch')} />
              <InputField label="Battery Level (%)" name="battery" type="number" min="0" max="100" {...ef('battery')} />
            </FormRow>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DeviceListPage;
