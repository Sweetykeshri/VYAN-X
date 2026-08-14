import { useState } from 'react';
import { AlertTriangle, Award, Plus, Edit2 } from 'lucide-react';
import { Card } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, TextareaField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyStaff } from '../../../data/dummyStaff';
import { BELT_RANKS, BRANCHES } from '../../../utils/constants';
import { filterBySearch, isExpiringSoon, isExpired } from '../../../utils/helpers';
import { formatDate, getInitials } from '../../../utils/formatters';
import './CoachProfilesPage.css';

const COACHES_DATA = dummyStaff
  .filter(s => s.role === 'Coach' || s.role === 'Head Coach')
  .map(s => ({
    ...s,
    belt: 'Black (3rd Dan)',
    certifications: ['WTF Certified Coach Level 2','First Aid & CPR'],
    certExpiry: s.role === 'Head Coach' ? '2027-06-01' : '2026-09-15',
    specialties: ['Poomsae','Sparring'],
    experience: s.role === 'Head Coach' ? '15 years' : '6 years',
    assignedClasses: 3,
  }));

const CoachProfilesPage = () => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [coaches, setCoaches] = useState(COACHES_DATA);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({});

  const filtered = filterBySearch(coaches, search, ['name','role','branch','belt']);
  const openEdit = (c) => { setForm({...c}); setEditTarget(c.id); setModalOpen(true); };
  const openAdd = () => { setForm({ name:'', email:'', role:'Coach', branch:'Downtown HQ', belt:'Black (1st Dan)', certExpiry:'', experience:'', specialties:[''] }); setEditTarget(null); setModalOpen(true); };

  const save = () => {
    if (editTarget) {
      setCoaches(prev => prev.map(c => c.id===editTarget ? {...c,...form} : c));
      toast('Coach profile updated', 'success');
    } else {
      setCoaches(prev => [...prev, {...form, id:`STF-${Date.now()}`, certifications:[], assignedClasses:0, avatar:null}]);
      toast('Coach added', 'success');
    }
    setModalOpen(false);
  };

  const set = k => e => setForm(p => ({...p, [k]: e.target.value}));

  return (
    <div className="coaches-page">
      <div className="page-header">
        <div><h1 className="page-title">Coach Profiles</h1><p className="page-subtitle">{coaches.length} coaches across all branches</p></div>
        <div style={{display:'flex',gap:'var(--space-3)'}}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search coaches..." />
          <Button onClick={openAdd}><Plus size={15}/>Add Coach</Button>
        </div>
      </div>

      <div className="coaches-grid">
        {filtered.map(c => {
          const certExpiring = isExpiringSoon(c.certExpiry, 60);
          const certExpired = isExpired(c.certExpiry);
          return (
            <div key={c.id} className={`coach-card ${certExpired ? 'coach-card--alert' : ''}`}>
              <div className="coach-card__header">
                <div className="coach-card__avatar">{getInitials(c.name)}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div className="coach-card__name">{c.name}</div>
                  <div className="coach-card__role">{c.role} · {c.branch}</div>
                  <div className="coach-card__belt">{c.belt}</div>
                </div>
                <Button variant="ghost" size="xs" iconOnly title="Edit profile" onClick={()=>openEdit(c)}><Edit2 size={14}/></Button>
              </div>

              {(certExpiring || certExpired) && (
                <div className="coach-card__alert">
                  <AlertTriangle size={13}/>
                  {certExpired ? 'Certification EXPIRED' : 'Certification expiring soon'} — {formatDate(c.certExpiry)}
                </div>
              )}

              <div className="coach-card__info">
                <div className="coach-card__info-row"><span>Experience</span><span>{c.experience}</span></div>
                <div className="coach-card__info-row"><span>Specialties</span><span>{Array.isArray(c.specialties)?c.specialties.join(', '):c.specialties}</span></div>
                <div className="coach-card__info-row"><span>Assigned Classes</span><span>{c.assignedClasses}</span></div>
                <div className="coach-card__info-row"><span>Cert Expiry</span><span style={{color: certExpired ? 'var(--red-primary)' : certExpiring ? 'var(--warning)' : 'var(--text-primary)'}}>{formatDate(c.certExpiry)}</span></div>
              </div>

              <div style={{marginTop:'var(--space-3)',display:'flex',flexWrap:'wrap',gap:'var(--space-2)'}}>
                {(c.certifications||[]).map(cert => (
                  <span key={cert} style={{display:'flex',alignItems:'center',gap:4,fontSize:'var(--text-xs)',background:'var(--bg-elevated)',border:'1px solid var(--border-primary)',borderRadius:'var(--radius-full)',padding:'2px 8px',color:'var(--text-secondary)'}}>
                    <Award size={10}/>{cert}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)} title={editTarget?'Edit Coach Profile':'Add Coach'} size="lg"
        footer={<><Button variant="secondary" onClick={()=>setModalOpen(false)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          <FormRow><InputField label="Full Name" name="name" required value={form.name||''} onChange={set('name')} /><InputField label="Email" name="email" type="email" value={form.email||''} onChange={set('email')} /></FormRow>
          <FormRow><SelectField label="Role" name="role" options={['Head Coach','Coach']} value={form.role||'Coach'} onChange={set('role')} /><SelectField label="Branch" name="branch" options={BRANCHES} value={form.branch||''} onChange={set('branch')} /></FormRow>
          <FormRow><SelectField label="Belt / Rank" name="belt" options={BELT_RANKS} value={form.belt||''} onChange={set('belt')} /><InputField label="Experience" name="exp" value={form.experience||''} onChange={set('experience')} placeholder="e.g. 8 years" /></FormRow>
          <InputField label="Certification Expiry Date" name="certExpiry" type="date" value={form.certExpiry||''} onChange={set('certExpiry')} />
          <TextareaField label="Specialties" name="spec" value={Array.isArray(form.specialties)?form.specialties.join(', '):form.specialties||''} onChange={e=>setForm(p=>({...p,specialties:e.target.value.split(', ')}))} placeholder="e.g. Poomsae, Sparring, Kicks" rows={2} />
        </div>
      </Modal>
    </div>
  );
};

export default CoachProfilesPage;
