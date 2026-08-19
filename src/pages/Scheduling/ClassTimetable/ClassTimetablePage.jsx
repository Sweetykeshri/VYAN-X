import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Users, X } from 'lucide-react';
import { Card } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyClasses } from '../../../data/dummySchedule';
import { DAYS_OF_WEEK, BRANCHES, CLASS_TYPES } from '../../../utils/constants';
import './ClassTimetablePage.css';

const TYPE_COLORS = {
  Beginner: '#2563EB', Intermediate: '#D97706', Advanced: '#7C7B2A',
  Elite: '#5A5A1E', Kids: '#16A34A', Adults: '#7C3AED', 'Competition Prep': '#0891B2',
};

const COACHES = ['Master Kim', 'Coach Park', 'Coach Lee', 'Coach Nguyen'];

const EMPTY_CLASS = {
  name: '', coach: 'Master Kim', branch: 'Downtown HQ', day: 'Monday',
  startTime: '09:00', endTime: '10:00', type: 'Beginner', capacity: 20, room: 'Mat A',
};

// Get Monday of a given week offset from today
const getWeekStart = (offset = 0) => {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) + offset * 7;
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const formatWeekRange = (weekStart) => {
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 6);
  const opts = { month: 'short', day: 'numeric' };
  return `${weekStart.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`;
};

const ClassTimetablePage = () => {
  const toast = useToast();
  const [classes, setClasses] = useState(dummyClasses);
  const [branchF, setBranchF] = useState('All');
  const [coachF, setCoachF] = useState('All');
  const [typeF, setTypeF] = useState('All');
  const [weekOffset, setWeekOffset] = useState(0);

  // Add class modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_CLASS);

  // View class modal
  const [viewClass, setViewClass] = useState(null);

  const weekStart = getWeekStart(weekOffset);

  const filtered = classes.filter(c =>
    (branchF === 'All' || c.branch === branchF) &&
    (coachF === 'All' || c.coach === coachF) &&
    (typeF === 'All' || c.type === typeF)
  );

  const coaches = [...new Set(classes.map(c => c.coach))];

  const f = (k) => ({ value: form[k] ?? '', onChange: e => setForm(p => ({ ...p, [k]: e.target.value })) });

  const handleAddClass = () => {
    if (!form.name.trim()) { toast('Class name is required', 'error'); return; }
    if (form.startTime >= form.endTime) { toast('End time must be after start time', 'error'); return; }
    const newClass = {
      ...form,
      id: `CLS-${String(Date.now()).slice(-4)}`,
      enrolled: 0,
      capacity: Number(form.capacity),
    };
    setClasses(prev => [...prev, newClass]);
    setAddOpen(false);
    setForm(EMPTY_CLASS);
    toast(`Class "${form.name}" added to ${form.day}`, 'success');
  };

  const handleDeleteClass = (id) => {
    setClasses(prev => prev.filter(c => c.id !== id));
    setViewClass(null);
    toast('Class removed from timetable', 'success');
  };

  return (
    <div className="timetable-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Class Timetable</h1>
          <p className="page-subtitle">{formatWeekRange(weekStart)} · {filtered.length} classes</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
            <Button variant="secondary" size="sm" iconOnly title="Previous week" onClick={() => setWeekOffset(o => o - 1)}><ChevronLeft size={15} /></Button>
            <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)}>Today</Button>
            <Button variant="secondary" size="sm" iconOnly title="Next week" onClick={() => setWeekOffset(o => o + 1)}><ChevronRight size={15} /></Button>
          </div>
          <Button onClick={() => { setForm(EMPTY_CLASS); setAddOpen(true); }}><Plus size={15} />Add Class</Button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-5)', flexWrap: 'wrap' }}>
        <select className="form-select" style={{ width: 'auto', minWidth: 160 }} value={branchF} onChange={e => setBranchF(e.target.value)}>
          <option value="All">All Branches</option>
          {BRANCHES.map(b => <option key={b}>{b}</option>)}
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 160 }} value={coachF} onChange={e => setCoachF(e.target.value)}>
          <option value="All">All Coaches</option>
          {coaches.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 160 }} value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="All">All Types</option>
          {CLASS_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {/* Week offset indicator */}
      {weekOffset !== 0 && (
        <div style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          Viewing: <strong style={{ color: 'var(--text-secondary)' }}>{formatWeekRange(weekStart)}</strong>
          <button onClick={() => setWeekOffset(0)} style={{ color: 'var(--red-primary)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 'var(--text-xs)', fontWeight: 600 }}>← Back to current week</button>
        </div>
      )}

      {/* Grid */}
      <div className="timetable-grid">
        {DAYS_OF_WEEK.map(day => {
          const dayClasses = filtered.filter(c => c.day === day);
          return (
            <div key={day} className="timetable-col">
              <div className="timetable-col__header">{day.slice(0, 3)}</div>
              <div className="timetable-col__body">
                {dayClasses.length === 0
                  ? <div className="timetable-empty">No classes</div>
                  : dayClasses.map(c => (
                    <div
                      key={c.id}
                      className="timetable-class"
                      style={{ '--class-color': TYPE_COLORS[c.type] || '#7C7B2A', cursor: 'pointer' }}
                      onClick={() => setViewClass(c)}
                      title={`${c.name} — click to view details`}
                    >
                      <div className="timetable-class__accent" />
                      <div className="timetable-class__time">{c.startTime} – {c.endTime}</div>
                      <div className="timetable-class__name">{c.name}</div>
                      <div className="timetable-class__coach">{c.coach}</div>
                      <div className="timetable-class__footer">
                        <span className="timetable-class__branch">{c.branch.split(' ')[0]}</span>
                        <span className="timetable-class__cap"><Users size={11} />{c.enrolled}/{c.capacity}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', marginTop: 'var(--space-4)' }}>
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', cursor: 'pointer' }}
            onClick={() => setTypeF(typeF === type ? 'All' : type)}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: color, outline: typeF === type ? `2px solid ${color}` : 'none', outlineOffset: 2 }} />
            {type}
          </div>
        ))}
      </div>

      {/* Add Class Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Class" size="lg"
        footer={<><Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button><Button onClick={handleAddClass}><Plus size={14} />Add Class</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <FormRow>
            <InputField label="Class Name" name="cname" required {...f('name')} placeholder="e.g. Advanced Sparring" />
            <SelectField label="Class Type" name="type" options={CLASS_TYPES} value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} />
          </FormRow>
          <FormRow>
            <SelectField label="Coach" name="coach" options={COACHES} value={form.coach} onChange={e => setForm(p => ({ ...p, coach: e.target.value }))} />
            <SelectField label="Branch" name="branch" options={BRANCHES} value={form.branch} onChange={e => setForm(p => ({ ...p, branch: e.target.value }))} />
          </FormRow>
          <FormRow>
            <SelectField label="Day of Week" name="day" options={DAYS_OF_WEEK} value={form.day} onChange={e => setForm(p => ({ ...p, day: e.target.value }))} />
            <InputField label="Room / Mat" name="room" {...f('room')} placeholder="e.g. Mat A" />
          </FormRow>
          <FormRow>
            <InputField label="Start Time" name="start" type="time" {...f('startTime')} />
            <InputField label="End Time" name="end" type="time" {...f('endTime')} />
          </FormRow>
          <InputField label="Capacity" name="cap" type="number" {...f('capacity')} hint="Maximum number of athletes" />
        </div>
      </Modal>

      {/* View/Edit Class Modal */}
      {viewClass && (
        <Modal isOpen={!!viewClass} onClose={() => setViewClass(null)} title="Class Details" size="md"
          footer={
            <>
              <Button variant="danger" onClick={() => handleDeleteClass(viewClass.id)}>Remove Class</Button>
              <Button variant="secondary" onClick={() => setViewClass(null)}>Close</Button>
            </>
          }>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', borderLeft: `4px solid ${TYPE_COLORS[viewClass.type] || 'var(--red-primary)'}` }}>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>{viewClass.name}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>{viewClass.type} · {viewClass.room}</div>
              </div>
            </div>
            {[
              ['Day', viewClass.day],
              ['Time', `${viewClass.startTime} – ${viewClass.endTime}`],
              ['Coach', viewClass.coach],
              ['Branch', viewClass.branch],
              ['Enrolled / Capacity', `${viewClass.enrolled} / ${viewClass.capacity}`],
              ['Room', viewClass.room],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ClassTimetablePage;
