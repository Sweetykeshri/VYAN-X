import { useState } from 'react';
import { Check, Upload, FileText } from 'lucide-react';
import { Card } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import { InputField, SelectField, TextareaField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { BELT_RANKS, BRANCHES, MEMBERSHIP_PLANS } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/formatters';
import './NewEnrollmentPage.css';

const STEPS = ['Athlete Info','Medical / Emergency','Waiver','Membership Plan','Confirmation'];

const EMPTY_FORM = {
  firstName:'', lastName:'', dob:'', gender:'', phone:'', email:'',
  branch:'', belt:'White', guardian:'', guardianPhone:'',
  medicalNotes:'', allergies:'', emergencyContact:'', emergencyPhone:'',
  waiverSigned: false, agreementChecked: false,
  selectedPlan: null,
};

const NewEnrollmentPage = () => {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const setVal = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const next = () => {
    if (step === 0 && (!form.firstName || !form.lastName || !form.dob || !form.gender || !form.phone)) {
      toast('Please fill in all required fields', 'error'); return;
    }
    if (step === 3 && !form.selectedPlan) {
      toast('Please select a membership plan', 'error'); return;
    }
    setStep(s => s + 1);
  };

  const handleSubmit = () => {
    toast(`Enrollment for ${form.firstName} ${form.lastName} submitted successfully!`, 'success');
    setForm(EMPTY_FORM);
    setStep(0);
  };

  const selectedPlan = MEMBERSHIP_PLANS.find(p => p.id === form.selectedPlan);

  return (
    <div className="enrollment-page" style={{ width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">New Enrollment</h1><p className="page-subtitle">Register a new athlete — Step {step+1} of {STEPS.length}</p></div>
      </div>

      {/* Stepper */}
      <div className="stepper">
        {STEPS.map((label, i) => (
          <div key={label} className="step">
            <div className="step__inner">
              <div className={`step__circle ${i < step ? 'step--done' : i === step ? 'step--active' : ''}`} style={i<step||i===step?{}:{}}>
                {i < step ? <Check size={16}/> : i + 1}
              </div>
              <span className={`step__label ${i < step ? 'step--done' : i === step ? 'step--active' : ''}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`step__connector ${i < step ? 'step__connector--done' : ''}`} />}
          </div>
        ))}
      </div>

      <Card>
        {/* Step 0: Athlete Info */}
        {step === 0 && (
          <div className="step-content">
            <div className="section-title">Athlete Information</div>
            <FormRow><InputField label="First Name" name="fn" required value={form.firstName} onChange={set('firstName')} /><InputField label="Last Name" name="ln" required value={form.lastName} onChange={set('lastName')} /></FormRow>
            <FormRow><InputField label="Date of Birth" name="dob" type="date" required value={form.dob} onChange={set('dob')} /><SelectField label="Gender" name="gender" required options={['Male','Female','Non-binary','Prefer not to say']} value={form.gender} onChange={set('gender')} placeholder="Select gender" /></FormRow>
            <FormRow><InputField label="Phone Number" name="phone" required value={form.phone} onChange={set('phone')} placeholder="+1 555-0000" /><InputField label="Email Address" name="email" type="email" value={form.email} onChange={set('email')} /></FormRow>
            <FormRow><SelectField label="Branch" name="branch" required options={BRANCHES} value={form.branch} onChange={set('branch')} placeholder="Select branch" /><SelectField label="Starting Belt" name="belt" options={BELT_RANKS} value={form.belt} onChange={set('belt')} /></FormRow>
            <div className="section-title" style={{marginTop:'var(--space-2)'}}>Guardian Information</div>
            <FormRow><InputField label="Guardian / Parent Name" name="guardian" value={form.guardian} onChange={set('guardian')} hint="Leave blank if adult athlete" /><InputField label="Guardian Phone" name="guardianPhone" value={form.guardianPhone} onChange={set('guardianPhone')} /></FormRow>
          </div>
        )}

        {/* Step 1: Medical */}
        {step === 1 && (
          <div className="step-content">
            <div className="section-title">Medical & Emergency Information</div>
            <TextareaField label="Medical Notes" name="medical" value={form.medicalNotes} onChange={set('medicalNotes')} placeholder="Any medical conditions, injuries, or notes coaches should be aware of..." rows={3} />
            <InputField label="Known Allergies" name="allergies" value={form.allergies} onChange={set('allergies')} placeholder="e.g. Peanuts, Latex, Penicillin — or 'None'" />
            <div style={{height:'1px',background:'var(--border-primary)',margin:'var(--space-2) 0'}} />
            <FormRow><InputField label="Emergency Contact Name" name="ec" required value={form.emergencyContact} onChange={set('emergencyContact')} /><InputField label="Emergency Contact Phone" name="ecp" required value={form.emergencyPhone} onChange={set('emergencyPhone')} /></FormRow>
          </div>
        )}

        {/* Step 2: Waiver */}
        {step === 2 && (
          <div className="step-content">
            <div className="section-title">Waiver & Consent</div>
            <div className="waiver-area" onClick={() => setVal('waiverSigned', true)}>
              {form.waiverSigned
                ? <div style={{color:'var(--success)',display:'flex',alignItems:'center',gap:'var(--space-2)'}}><Check size={18}/> Waiver document uploaded</div>
                : <><Upload size={22} style={{color:'var(--text-muted)',margin:'0 auto'}}/><p style={{color:'var(--text-secondary)',fontSize:'var(--text-sm)',marginTop:'var(--space-2)'}}>Click to upload waiver document</p><p style={{color:'var(--text-muted)',fontSize:'var(--text-xs)'}}>PDF, DOCX up to 10MB</p></>}
            </div>
            <div>
              <div style={{fontSize:'var(--text-sm)',fontWeight:600,marginBottom:'var(--space-2)',color:'var(--text-primary)'}}>E-Signature</div>
              <div className="sig-area">Click and drag to sign</div>
            </div>
            <label style={{display:'flex',alignItems:'center',gap:'var(--space-3)',cursor:'pointer',padding:'var(--space-3)',background:'var(--bg-elevated)',borderRadius:'var(--radius-md)',border:`1px solid ${form.agreementChecked?'var(--success)':'var(--border-primary)'}`}}>
              <input type="checkbox" checked={form.agreementChecked} onChange={e=>setVal('agreementChecked',e.target.checked)} style={{width:16,height:16,accentColor:'var(--red-primary)'}} />
              <span style={{fontSize:'var(--text-sm)',color:'var(--text-primary)'}}>I confirm that the athlete/guardian has read and agreed to the VYAN-X Taekwondo liability waiver and code of conduct.</span>
            </label>
          </div>
        )}

        {/* Step 3: Membership */}
        {step === 3 && (
          <div className="step-content">
            <div className="section-title">Select Membership Plan</div>
            <div className="plan-grid">
              {MEMBERSHIP_PLANS.map(plan => (
                <div key={plan.id} className={`plan-card ${form.selectedPlan===plan.id?'plan-card--selected':''}`} onClick={()=>setVal('selectedPlan',plan.id)}>
                  <div className="plan-card__name">{plan.label}</div>
                  <div className="plan-card__price">{formatCurrency(plan.price)}<span>/period</span></div>
                  <div className="plan-card__desc">{plan.id==='monthly'?'Billed monthly, cancel anytime':plan.id==='quarterly'?'Billed every 3 months':plan.id==='biannual'?'Billed every 6 months':'Best value — billed annually'}</div>
                  {form.selectedPlan===plan.id && <div style={{marginTop:'var(--space-2)',display:'flex',alignItems:'center',gap:4,color:'var(--red-primary)',fontSize:'var(--text-xs)',fontWeight:700}}><Check size={12}/>Selected</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === 4 && (
          <div className="step-content">
            <div className="section-title">Review & Confirm Enrollment</div>
            <div className="confirm-list">
              <div className="confirm-row"><span className="confirm-row__label">Full Name</span><span className="confirm-row__value">{form.firstName} {form.lastName}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Date of Birth</span><span className="confirm-row__value">{form.dob || '—'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Gender</span><span className="confirm-row__value">{form.gender || '—'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Phone</span><span className="confirm-row__value">{form.phone || '—'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Branch</span><span className="confirm-row__value">{form.branch || '—'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Starting Belt</span><span className="confirm-row__value">{form.belt}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Membership Plan</span><span className="confirm-row__value">{selectedPlan ? `${selectedPlan.label} — ${formatCurrency(selectedPlan.price)}` : '—'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Emergency Contact</span><span className="confirm-row__value">{form.emergencyContact || '—'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Waiver</span><span className="confirm-row__value" style={{color:form.waiverSigned?'var(--success)':'var(--warning)'}}>{form.waiverSigned?'Uploaded':'Not uploaded'}</span></div>
              <div className="confirm-row"><span className="confirm-row__label">Agreement</span><span className="confirm-row__value" style={{color:form.agreementChecked?'var(--success)':'var(--warning)'}}>{form.agreementChecked?'Signed':'Not signed'}</span></div>
            </div>
          </div>
        )}

        <div className="enrollment-nav">
          <Button variant="secondary" onClick={() => setStep(s=>s-1)} disabled={step===0}>Back</Button>
          {step < 4
            ? <Button onClick={next}>Next Step →</Button>
            : <Button onClick={handleSubmit}><FileText size={15}/>Submit Enrollment</Button>}
        </div>
      </Card>
    </div>
  );
};

export default NewEnrollmentPage;
