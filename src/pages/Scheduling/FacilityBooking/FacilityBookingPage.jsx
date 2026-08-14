import { useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { dummyFacilityBookings } from '../../../data/dummySchedule';
import { BRANCHES } from '../../../utils/constants';
import { useToast } from '../../../components/common/Toast/Toast';
import './FacilityBookingPage.css';

const FACILITIES = ['Mat A','Mat B','Mat C','Conference Room','Weights Room'];

const FacilityBookingPage = () => {
  const toast = useToast();
  const [bookings, setBookings] = useState(dummyFacilityBookings);
  const [branchF, setBranchF] = useState('All');
  const [facilityF, setFacilityF] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ facility:'Mat A', branch:'Downtown HQ', title:'', bookedBy:'', date:'', startTime:'', endTime:'' });

  const filtered = bookings.filter(b =>
    (branchF === 'All' || b.branch === branchF) &&
    (facilityF === 'All' || b.facility === facilityF)
  );

  const checkConflict = (f) => bookings.some(b =>
    b.facility === f.facility && b.date === f.date && b.id !== f.id &&
    ((f.startTime >= b.startTime && f.startTime < b.endTime) || (f.endTime > b.startTime && f.endTime <= b.endTime))
  );

  const handleAdd = () => {
    if (!form.title || !form.date || !form.startTime || !form.endTime) { toast('Fill in all required fields', 'error'); return; }
    if (form.startTime >= form.endTime) { toast('End time must be after start time', 'error'); return; }
    const conflict = checkConflict(form);
    if (conflict) { toast('Booking conflict detected! This time slot overlaps an existing booking.', 'error'); return; }
    setBookings(prev => [...prev, { ...form, id:`BK-${String(Date.now()).slice(-4)}`, status:'Reserved' }]);
    setModalOpen(false);
    toast('Booking created successfully', 'success');
  };

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="facility-page">
      <div className="page-header">
        <div><h1 className="page-title">Facility Booking</h1><p className="page-subtitle">Manage room and mat reservations</p></div>
        <div style={{display:'flex',gap:'var(--space-3)'}}>
          <select className="form-select" style={{width:'auto',minWidth:160}} value={branchF} onChange={e=>setBranchF(e.target.value)}>
            <option value="All">All Branches</option>
            {BRANCHES.map(b=><option key={b}>{b}</option>)}
          </select>
          <select className="form-select" style={{width:'auto',minWidth:140}} value={facilityF} onChange={e=>setFacilityF(e.target.value)}>
            <option value="All">All Facilities</option>
            {FACILITIES.map(f=><option key={f}>{f}</option>)}
          </select>
          <Button onClick={()=>setModalOpen(true)}><Plus size={15}/>New Booking</Button>
        </div>
      </div>

      <div style={{display:'flex',gap:'var(--space-3)',marginBottom:'var(--space-5)',flexWrap:'wrap'}}>
        {[{label:'Available',color:'var(--success)'},{label:'Reserved',color:'var(--warning)'},{label:'Conflict',color:'var(--red-primary)'}].map(s=>(
          <div key={s.label} style={{display:'flex',alignItems:'center',gap:6,fontSize:'var(--text-xs)',color:'var(--text-secondary)'}}>
            <div style={{width:10,height:10,borderRadius:2,background:s.color}}/>{s.label}
          </div>
        ))}
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
        {filtered.map(b => (
          <Card key={b.id} hoverable>
            <div style={{display:'flex',alignItems:'center',gap:'var(--space-4)'}}>
              <div style={{width:48,height:48,borderRadius:'var(--radius-md)',background:'var(--red-subtle)',border:'1px solid var(--red-border)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                <span style={{fontSize:'var(--text-xs)',fontWeight:800,color:'var(--red-primary)',textAlign:'center',lineHeight:1.2}}>{b.facility.replace(' ','\n')}</span>
              </div>
              <div style={{flex:1}}>
                <div style={{fontWeight:700,color:'var(--text-primary)',fontSize:'var(--text-sm)'}}>{b.title}</div>
                <div style={{fontSize:'var(--text-xs)',color:'var(--text-secondary)',marginTop:2}}>
                  {b.branch} · {b.date} · {b.startTime}–{b.endTime}
                </div>
                <div style={{fontSize:'var(--text-xs)',color:'var(--text-muted)',marginTop:1}}>Booked by: {b.bookedBy}</div>
              </div>
              <StatusBadge status={b.status} />
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <div style={{textAlign:'center',padding:'var(--space-12)',color:'var(--text-muted)'}}>No bookings found for the selected filters.</div>}
      </div>

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)} title="New Facility Booking" size="md"
        footer={<><Button variant="secondary" onClick={()=>setModalOpen(false)}>Cancel</Button><Button onClick={handleAdd}>Create Booking</Button></>}>
        <div style={{display:'flex',flexDirection:'column',gap:'var(--space-4)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'var(--space-2)',padding:'var(--space-3)',background:'var(--warning-bg)',border:'1px solid var(--warning-border)',borderRadius:'var(--radius-md)'}}>
            <AlertTriangle size={14} style={{color:'var(--warning)',flexShrink:0}}/>
            <span style={{fontSize:'var(--text-xs)',color:'var(--warning)'}}>Conflict detection is active — overlapping bookings will be flagged.</span>
          </div>
          <FormRow>
            <SelectField label="Facility" name="facility" options={FACILITIES} value={form.facility} onChange={set('facility')} />
            <SelectField label="Branch" name="branch" options={BRANCHES} value={form.branch} onChange={set('branch')} />
          </FormRow>
          <InputField label="Booking Title" name="title" required value={form.title} onChange={set('title')} placeholder="e.g. Advanced Sparring Class" />
          <InputField label="Booked By" name="by" value={form.bookedBy} onChange={set('bookedBy')} placeholder="Staff name" />
          <InputField label="Date" name="date" type="date" required value={form.date} onChange={set('date')} />
          <FormRow>
            <InputField label="Start Time" name="start" type="time" required value={form.startTime} onChange={set('startTime')} />
            <InputField label="End Time" name="end" type="time" required value={form.endTime} onChange={set('endTime')} />
          </FormRow>
        </div>
      </Modal>
    </div>
  );
};

export default FacilityBookingPage;
