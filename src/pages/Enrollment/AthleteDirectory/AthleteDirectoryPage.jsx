import { useState } from 'react';
import { Eye, Edit2 } from 'lucide-react';
import { Table, Th, Td, TableActions, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Pagination from '../../../components/common/Pagination/Pagination';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, TextareaField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { TkdBeltIcon, TkdAthleteIcon, TkdKickIcon } from '../../../components/common/TkdIcons/TkdIcons';
import { dummyAthletes } from '../../../data/dummyAthletes';
import { LIFECYCLE_STAGES, BRANCHES, BELT_RANKS, ITEMS_PER_PAGE } from '../../../utils/constants';
import { filterBySearch, paginateData, getTotalPages, sortBy } from '../../../utils/helpers';
import { formatDate, getInitials } from '../../../utils/formatters';
import './AthleteDirectoryPage.css';

/* Belt colour mapping — visual belt colour dots */
const BELT_COLORS = {
  'White':           '#F5F5F5',
  'Yellow':          '#EAB308',
  'Orange':          '#F97316',
  'Green':           '#16A34A',
  'Blue':            '#2563EB',
  'Brown':           '#92400E',
  'Red':             '#DC2626',
  'Black (1st Dan)': '#1C1C1C',
  'Black (2nd Dan)': '#1C1C1C',
  'Black (3rd Dan)': '#1C1C1C',
};

const BeltDot = ({ belt }) => {
  const color = BELT_COLORS[belt] || '#9A9A70';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      <span style={{ width: 10, height: 10, borderRadius: 2, background: color, flexShrink: 0, border: '1px solid rgba(0,0,0,0.12)', display: 'inline-block' }} />
      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-primary)' }}>{belt}</span>
    </span>
  );
};

const AthleteDirectoryPage = () => {
  const toast = useToast();
  const [athletes, setAthletes] = useState(dummyAthletes);
  const [search, setSearch] = useState('');
  const [lifecycleF, setLifecycleF] = useState('All');
  const [branchF, setBranchF] = useState('All');
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  // View modal
  const [viewAthlete, setViewAthlete] = useState(null);

  // Edit modal
  const [editAthlete, setEditAthlete] = useState(null);
  const [editForm, setEditForm] = useState({});

  const filtered = sortBy(
    filterBySearch(athletes, search, ['name','id','branch','belt','lifecycle'])
      .filter(a => lifecycleF === 'All' || a.lifecycle === lifecycleF)
      .filter(a => branchF === 'All' || a.branch === branchF),
    sortKey, sortDir
  );
  const paginated = paginateData(filtered, page, ITEMS_PER_PAGE);
  const totalPages = getTotalPages(filtered.length, ITEMS_PER_PAGE);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const openEdit = (a) => {
    setEditForm({ ...a });
    setEditAthlete(a);
  };

  const saveEdit = () => {
    if (!editForm.name?.trim()) { toast('Name is required', 'error'); return; }
    setAthletes(prev => prev.map(a => a.id === editAthlete.id ? { ...a, ...editForm } : a));
    setEditAthlete(null);
    toast('Athlete profile updated', 'success');
  };

  const ef = (k) => ({ value: editForm[k] || '', onChange: e => setEditForm(p => ({ ...p, [k]: e.target.value })) });

  return (
    <div className="athlete-dir-page">
      <div className="page-header">
        <div><h1 className="page-title">Athlete Directory</h1><p className="page-subtitle">{filtered.length} athletes</p></div>
        <SearchBar value={search} onChange={v => { setSearch(v); setPage(1); }} placeholder="Search athletes..." wide />
      </div>

      <div className="athlete-dir-filters">
        <div className="flex gap-2 flex-wrap">
          {['All', ...LIFECYCLE_STAGES].map(s => (
            <button key={s} className={`filter-pill ${lifecycleF === s ? 'filter-pill--active' : ''}`} onClick={() => { setLifecycleF(s); setPage(1); }}>{s}</button>
          ))}
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 160 }} value={branchF} onChange={e => { setBranchF(e.target.value); setPage(1); }}>
          <option value="All">All Branches</option>
          {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      <Table>
        <thead>
          <tr>
            <Th sortable sorted={sortKey === 'name' ? sortDir : null} onSort={() => handleSort('name')}>Athlete</Th>
            <Th>Athlete ID</Th>
            <Th sortable sorted={sortKey === 'branch' ? sortDir : null} onSort={() => handleSort('branch')}>Branch</Th>
            <Th sortable sorted={sortKey === 'belt' ? sortDir : null} onSort={() => handleSort('belt')}>Belt</Th>
            <Th>Membership</Th>
            <Th sortable sorted={sortKey === 'lifecycle' ? sortDir : null} onSort={() => handleSort('lifecycle')}>Lifecycle</Th>
            <Th>App Status</Th>
            <Th>Last Activity</Th>
            <Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {paginated.length === 0 ? <TableEmpty /> :
            paginated.map(a => (
              <tr key={a.id}>
                <Td><AthleteCell name={a.name} sub={a.email} /></Td>
                <Td muted>{a.id}</Td>
                <Td muted>{a.branch}</Td>
                <Td><BeltDot belt={a.belt} /></Td>
                <Td><StatusBadge status={a.membership} /></Td>
                <Td><StatusBadge status={a.lifecycle} showDot /></Td>
                <Td><StatusBadge status={a.appStatus} /></Td>
                <Td muted>{formatDate(a.lastActivity)}</Td>
                <Td>
                  <TableActions>
                    <Button variant="ghost" size="xs" iconOnly title="View Profile" onClick={() => setViewAthlete(a)}><Eye size={14} /></Button>
                    <Button variant="ghost" size="xs" iconOnly title="Edit Athlete" onClick={() => openEdit(a)}><Edit2 size={14} /></Button>
                  </TableActions>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} itemsPerPage={ITEMS_PER_PAGE} />

      {/* ── View Modal ── */}
      {viewAthlete && (
        <Modal isOpen={!!viewAthlete} onClose={() => setViewAthlete(null)} title="Athlete Profile" size="lg"
          footer={<><Button variant="secondary" onClick={() => setViewAthlete(null)}>Close</Button><Button onClick={() => { openEdit(viewAthlete); setViewAthlete(null); }}>Edit Profile</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-primary)' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--olive-subtle)', border: '2px solid var(--olive-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--olive)' }}>{getInitials(viewAthlete.name)}</div>
                {/* TKD belt rank badge */}
                <div style={{ position: 'absolute', bottom: -4, right: -4, width: 22, height: 22, borderRadius: '50%', background: BELT_COLORS[viewAthlete.belt] || '#9A9A70', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TkdBeltIcon size={11} color={viewAthlete.belt?.includes('Black') ? '#fff' : 'rgba(0,0,0,0.5)'} />
                </div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700 }}>{viewAthlete.name}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>{viewAthlete.id} · {viewAthlete.branch}</div>
                <div style={{ marginTop: 4, display: 'flex', gap: 8 }}><StatusBadge status={viewAthlete.lifecycle} /><StatusBadge status={viewAthlete.belt} /></div>
              </div>
            </div>
            {[['Phone', viewAthlete.phone], ['Email', viewAthlete.email], ['Branch', viewAthlete.branch], ['Membership', viewAthlete.membership], ['Coach', viewAthlete.coach], ['Guardian', viewAthlete.guardian || 'N/A'], ['Emergency Contact', viewAthlete.emergencyContact], ['Medical Notes', viewAthlete.medical || 'None'], ['Allergies', viewAthlete.allergies]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v || '—'}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {editAthlete && (
        <Modal isOpen={!!editAthlete} onClose={() => setEditAthlete(null)} title={`Edit — ${editAthlete.name}`} size="lg"
          footer={<><Button variant="secondary" onClick={() => setEditAthlete(null)}>Cancel</Button><Button onClick={saveEdit}>Save Changes</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <FormRow>
              <InputField label="Full Name" name="name" required {...ef('name')} />
              <InputField label="Email" name="email" type="email" {...ef('email')} />
            </FormRow>
            <FormRow>
              <InputField label="Phone" name="phone" {...ef('phone')} />
              <InputField label="Date of Birth" name="dob" type="date" {...ef('dob')} />
            </FormRow>
            <FormRow>
              <SelectField label="Branch" name="branch" options={BRANCHES} {...ef('branch')} />
              <SelectField label="Belt" name="belt" options={BELT_RANKS} {...ef('belt')} />
            </FormRow>
            <FormRow>
              <SelectField label="Lifecycle Stage" name="lifecycle" options={LIFECYCLE_STAGES} {...ef('lifecycle')} />
              <SelectField label="Membership" name="membership" options={['Monthly', 'Quarterly', 'Bi-Annual', 'Annual']} {...ef('membership')} />
            </FormRow>
            <FormRow>
              <InputField label="Emergency Contact" name="ec" {...ef('emergencyContact')} />
              <InputField label="Emergency Phone" name="ecp" {...ef('emergencyPhone')} />
            </FormRow>
            <TextareaField label="Medical Notes" name="medical" {...ef('medical')} rows={2} />
            <InputField label="Allergies" name="allergies" {...ef('allergies')} />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AthleteDirectoryPage;
