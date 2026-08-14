import { useState } from 'react';
import { Plus, MapPin, Phone, Clock, Users, Edit2, Trash2, User } from 'lucide-react';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog/ConfirmDialog';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyBranches } from '../../../data/dummyBranches';
import { filterBySearch } from '../../../utils/helpers';
import './BranchesPage.css';

const EMPTY = { name:'', address:'', contact:'', timing:'', capacity:'', manager:'', status:'Active' };

const BranchesPage = () => {
  const toast = useToast();
  const [branches, setBranches] = useState(dummyBranches);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = filterBySearch(branches, search, ['name','address','manager','status']);

  const openAdd = () => { setForm(EMPTY); setEditTarget(null); setModalOpen(true); };
  const openEdit = (b) => { setForm({...b}); setEditTarget(b.id); setModalOpen(true); };

  const handleSave = () => {
    if (!form.name.trim()) { toast('Branch name is required', 'error'); return; }
    if (editTarget) {
      setBranches(prev => prev.map(b => b.id === editTarget ? { ...b, ...form } : b));
      toast('Branch updated successfully', 'success');
    } else {
      const newB = { ...form, id: `BR-00${branches.length + 1}`, athletes: 0, coaches: 0, capacity: Number(form.capacity) };
      setBranches(prev => [...prev, newB]);
      toast('Branch added successfully', 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    setBranches(prev => prev.filter(b => b.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast('Branch deleted', 'success');
  };

  const field = (k) => ({ value: form[k] || '', onChange: e => setForm(p => ({ ...p, [k]: e.target.value })) });

  return (
    <div className="branches-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Branches</h1>
          <p className="page-subtitle">{branches.length} branches · {branches.filter(b=>b.status==='Active').length} active</p>
        </div>
        <div className="flex gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search branches..." />
          <Button onClick={openAdd}><Plus size={15}/>Add Branch</Button>
        </div>
      </div>

      <div className="branch-grid">
        {filtered.map(b => (
          <div key={b.id} className="branch-card">
            <div className="branch-card__accent" />
            <div className="branch-card__header">
              <div>
                <div className="branch-card__name">{b.name}</div>
                <div className="branch-card__id">{b.id}</div>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <div className="branch-card__info">
              <div className="branch-card__info-row"><MapPin size={13} className="branch-card__info-icon"/>{b.address}</div>
              <div className="branch-card__info-row"><Phone size={13} className="branch-card__info-icon"/>{b.contact}</div>
              <div className="branch-card__info-row"><Clock size={13} className="branch-card__info-icon"/>{b.timing}</div>
              <div className="branch-card__info-row"><User size={13} className="branch-card__info-icon"/>Manager: {b.manager}</div>
            </div>
            <div className="branch-card__stats">
              <div><div className="branch-card__stat-val">{b.athletes}</div><div className="branch-card__stat-lbl">Athletes</div></div>
              <div><div className="branch-card__stat-val">{b.coaches}</div><div className="branch-card__stat-lbl">Coaches</div></div>
              <div><div className="branch-card__stat-val">{b.capacity}</div><div className="branch-card__stat-lbl">Capacity</div></div>
            </div>
            <div className="branch-card__actions">
              <Button variant="secondary" size="sm" onClick={() => openEdit(b)}><Edit2 size={13}/>Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(b)}><Trash2 size={13}/>Delete</Button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Branch' : 'Add New Branch'} size="lg"
        footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget ? 'Save Changes' : 'Add Branch'}</Button></>}>
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
          <FormRow>
            <InputField label="Branch Name" name="name" required placeholder="e.g. Downtown HQ" {...field('name')} />
            <SelectField label="Status" name="status" options={['Active','Inactive']} {...field('status')} />
          </FormRow>
          <InputField label="Address" name="address" required placeholder="Full address" {...field('address')} />
          <FormRow>
            <InputField label="Contact Number" name="contact" placeholder="+1 555-0000" {...field('contact')} />
            <InputField label="Capacity" name="capacity" type="number" placeholder="50" {...field('capacity')} />
          </FormRow>
          <InputField label="Operating Hours" name="timing" placeholder="Mon-Fri: 6AM-9PM" {...field('timing')} />
          <InputField label="Branch Manager" name="manager" placeholder="Manager name" {...field('manager')} />
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Delete Branch" message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`} />
    </div>
  );
};

export default BranchesPage;
