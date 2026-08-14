import { useState } from 'react';
import { Plus, Edit2, Trash2, Shield } from 'lucide-react';
import { Table, Th, Td, TableActions, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import ConfirmDialog from '../../../components/common/ConfirmDialog/ConfirmDialog';
import { InputField, SelectField, Toggle, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyStaff } from '../../../data/dummyStaff';
import { ROLES } from '../../../utils/constants';
import { filterBySearch } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatters';
import './StaffRolesPage.css';

const PERMISSIONS_LIST = [
  { key:'athletes',  label:'Manage Athletes',   desc:'View, add, edit athletes' },
  { key:'classes',   label:'Manage Classes',     desc:'Create and edit class schedules' },
  { key:'billing',   label:'Billing Access',     desc:'View invoices and payments' },
  { key:'reports',   label:'Reports & Analytics',desc:'Access business reports' },
  { key:'staff',     label:'Staff Management',   desc:'Add and manage staff accounts' },
  { key:'inventory', label:'Device Inventory',   desc:'Manage wearable devices' },
];

const EMPTY = { name:'', email:'', phone:'', role:'Coach', branch:'Downtown HQ', status:'Active' };

const StaffRolesPage = () => {
  const toast = useToast();
  const [staff, setStaff] = useState(dummyStaff);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [perms, setPerms] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = filterBySearch(staff, search, ['name','email','role','branch'])
    .filter(s => roleFilter === 'All' || s.role === roleFilter);

  const openAdd = () => { setForm(EMPTY); setPerms({}); setEditTarget(null); setModalOpen(true); };
  const openEdit = (s) => {
    setForm({...s}); setEditTarget(s.id);
    const p = {}; (s.permissions||[]).forEach(k => p[k] = true);
    setPerms(p); setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.email) { toast('Name and email are required', 'error'); return; }
    const permissions = Object.keys(perms).filter(k => perms[k]);
    if (editTarget) {
      setStaff(prev => prev.map(s => s.id === editTarget ? {...s,...form, permissions} : s));
      toast('Staff member updated', 'success');
    } else {
      setStaff(prev => [...prev, {...form, id:`STF-${String(Date.now()).slice(-3)}`, joinDate: new Date().toISOString().split('T')[0], permissions, avatar:null }]);
      toast('Staff member added', 'success');
    }
    setModalOpen(false);
  };

  const field = (k) => ({ value: form[k]||'', onChange: e => setForm(p=>({...p,[k]:e.target.value})) });

  return (
    <div className="staff-roles-page" style={{ width: '100%' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Staff & Roles</h1>
          <p className="page-subtitle">{staff.length} staff members across all branches</p>
        </div>
        <div className="flex gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search staff..." />
          <Button onClick={openAdd}><Plus size={15}/>Add Staff</Button>
        </div>
      </div>

      <div className="staff-toolbar">
        <div className="staff-filters">
          {['All', ...ROLES].map(r => (
            <button key={r} className={`filter-pill ${roleFilter===r?'filter-pill--active':''}`} onClick={()=>setRoleFilter(r)}>{r}</button>
          ))}
        </div>
        <span style={{fontSize:'var(--text-sm)', color:'var(--text-muted)'}}>{filtered.length} results</span>
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Staff Member</Th><Th>Role</Th><Th>Branch</Th>
            <Th>Joined</Th><Th>Status</Th><Th>Permissions</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? <TableEmpty message="No staff found." /> :
            filtered.map(s => (
              <tr key={s.id}>
                <Td><AthleteCell name={s.name} sub={s.email} /></Td>
                <Td><span style={{display:'flex',alignItems:'center',gap:6}}><Shield size={13} style={{color:'var(--red-primary)'}}/>{s.role}</span></Td>
                <Td muted>{s.branch}</Td>
                <Td muted>{formatDate(s.joinDate)}</Td>
                <Td><StatusBadge status={s.status} /></Td>
                <Td muted>{s.permissions?.includes('all') ? 'Full Access' : `${s.permissions?.length||0} permissions`}</Td>
                <Td>
                  <TableActions>
                    <Button variant="ghost" size="xs" iconOnly title="Edit" onClick={()=>openEdit(s)}><Edit2 size={14}/></Button>
                    <Button variant="ghost" size="xs" iconOnly title="Delete" onClick={()=>setDeleteTarget(s)}><Trash2 size={14}/></Button>
                  </TableActions>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)}
        title={editTarget?'Edit Staff Member':'Add Staff Member'} size="lg"
        footer={<><Button variant="secondary" onClick={()=>setModalOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editTarget?'Save Changes':'Add Staff'}</Button></>}>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          <FormRow>
            <InputField label="Full Name" name="name" required {...field('name')} />
            <InputField label="Email" name="email" type="email" required {...field('email')} />
          </FormRow>
          <FormRow>
            <InputField label="Phone" name="phone" {...field('phone')} />
            <SelectField label="Role" name="role" options={ROLES} {...field('role')} />
          </FormRow>
          <FormRow>
            <InputField label="Branch" name="branch" {...field('branch')} />
            <SelectField label="Status" name="status" options={['Active','Inactive']} {...field('status')} />
          </FormRow>
          <div>
            <div className="section-title" style={{marginBottom:'var(--space-3)'}}>Permissions</div>
            <div className="permissions-grid">
              {PERMISSIONS_LIST.map(p => (
                <div key={p.key} className="permission-item">
                  <div>
                    <div className="permission-item__label">{p.label}</div>
                    <div className="permission-item__desc">{p.desc}</div>
                  </div>
                  <Toggle name={p.key} checked={!!perms[p.key]} onChange={e=>setPerms(prev=>({...prev,[p.key]:e.target.checked}))} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteTarget} onClose={()=>setDeleteTarget(null)} onConfirm={()=>{setStaff(p=>p.filter(s=>s.id!==deleteTarget.id));setDeleteTarget(null);toast('Staff member removed','success');}}
        title="Remove Staff Member" message={`Remove "${deleteTarget?.name}" from the system?`} />
    </div>
  );
};

export default StaffRolesPage;
