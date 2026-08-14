import { useState } from 'react';
import { Settings, Palette, Award, Bell, Mail, MessageSquare, Save, Upload } from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import { InputField, TextareaField, SelectField, Toggle, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import './ConfigPage.css';

const TABS = [
  { id: 'branding',  label: 'Branding',              icon: Palette },
  { id: 'belt',      label: 'Belt System',            icon: Award },
  { id: 'notif',     label: 'Notification Templates', icon: Bell },
  { id: 'email',     label: 'Email Templates',        icon: Mail },
  { id: 'sms',       label: 'SMS Templates',          icon: MessageSquare },
  { id: 'system',    label: 'System Preferences',     icon: Settings },
];

const ConfigPage = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('branding');

  /* ── Branding ── */
  const [branding, setBranding] = useState({
    name: 'VYAN-X Taekwondo AI',
    tagline: 'AI-Powered Performance & Development',
    primaryColor: '#E10600',
    website: 'https://vyanx.com',
    logoName: '',
  });

  /* ── Belt rules ── */
  const [beltRules, setBeltRules] = useState({
    minClassesPerBelt: '24',
    minMonthsPerBelt: '3',
    examRequired: true,
    coachApproval: true,
  });

  /* ── Notification prefs ── */
  const [notifPrefs, setNotifPrefs] = useState({
    emailEnabled: true,
    smsEnabled: true,
    appEnabled: true,
    overdueThreshold: '7',
  });

  /* ── Email templates (fully editable) ── */
  const [emailTemplates, setEmailTemplates] = useState([
    {
      id: 'welcome',
      label: 'Welcome Email',
      subject: 'Welcome to VYAN-X Taekwondo!',
      body: 'Dear {athlete_name},\n\nWelcome to VYAN-X Taekwondo AI. We are thrilled to have you join our academy.\n\nYour member ID is: {athlete_id}\nYour first class is scheduled for: {first_class_date}\n\nSee you on the mat!\n\nVYAN-X Taekwondo AI Team',
    },
    {
      id: 'payment_reminder',
      label: 'Payment Reminder',
      subject: 'Payment Reminder — {invoice_id}',
      body: 'Dear {athlete_name},\n\nThis is a reminder that your payment of {amount} is due on {due_date}.\n\nPlease log in to your account to settle this invoice.\n\nThank you.',
    },
    {
      id: 'belt_promotion',
      label: 'Belt Promotion',
      subject: 'Congratulations on your belt promotion!',
      body: 'Dear {athlete_name},\n\nCongratulations! You have been promoted to {new_belt}.\n\nThis is a tremendous achievement. Keep training hard!\n\nVYAN-X Taekwondo AI Team',
    },
  ]);

  /* ── SMS templates (fully editable) ── */
  const [smsTemplates, setSmsTemplates] = useState([
    { id: 'overdue', label: 'Payment Overdue', msg: 'Hi {athlete_name}, your payment of {amount} is overdue. Please settle at vyanx.com or contact us. — VYAN-X TKD' },
    { id: 'reminder', label: 'Class Reminder', msg: 'Reminder: Your {class_name} class is tomorrow at {class_time} at {branch}. See you there! — VYAN-X TKD' },
    { id: 'promo', label: 'Promotion Alert', msg: 'Congratulations {athlete_name} on your {new_belt} belt promotion! — VYAN-X TKD' },
  ]);

  /* ── System prefs ── */
  const [sysprefs, setSysprefs] = useState({
    timezone: 'America/New_York',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    weekStart: 'Monday',
    maintenanceMode: false,
    selfRegistration: true,
    autoInvoice: true,
  });

  /* ── Handlers ── */
  const updateEmailTemplate = (id, field, value) =>
    setEmailTemplates(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));

  const updateSmsTemplate = (id, value) =>
    setSmsTemplates(prev => prev.map(t => t.id === id ? { ...t, msg: value } : t));

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setBranding(p => ({ ...p, logoName: file.name }));
      toast(`Logo "${file.name}" uploaded successfully`, 'success');
    }
  };

  const save = () => toast('Settings saved successfully', 'success');

  return (
    <div className="config-page">
      <div className="page-header">
        <div><h1 className="page-title">Configuration</h1><p className="page-subtitle">Manage academy-wide settings and preferences</p></div>
        <Button onClick={save}><Save size={15} />Save Changes</Button>
      </div>

      <div className="config-layout">
        {/* ── Sidebar tabs ── */}
        <aside className="config-tabs">
          {TABS.map(t => (
            <button key={t.id} className={`config-tab ${activeTab === t.id ? 'config-tab--active' : ''}`} onClick={() => setActiveTab(t.id)}>
              <t.icon size={16} />{t.label}
            </button>
          ))}
        </aside>

        <div className="config-content">
          {/* ── BRANDING ── */}
          {activeTab === 'branding' && (
            <Card>
              <CardHeader title="Academy Branding" subtitle="Customize your academy's public-facing identity" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {/* Logo upload */}
                <label className="logo-upload-area" htmlFor="logo-upload" style={{ cursor: 'pointer' }}>
                  <Upload size={24} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                    {branding.logoName ? `✓ ${branding.logoName}` : 'Upload Academy Logo'}
                  </span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>PNG, JPG up to 2MB</span>
                  <input id="logo-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
                  <Button variant="secondary" size="sm" onClick={e => e.preventDefault()} type="button">Choose File</Button>
                </label>
                <FormRow>
                  <InputField label="Academy Name" name="aname" required value={branding.name} onChange={e => setBranding(p => ({ ...p, name: e.target.value }))} />
                  <InputField label="Tagline" name="tagline" value={branding.tagline} onChange={e => setBranding(p => ({ ...p, tagline: e.target.value }))} />
                </FormRow>
                <FormRow>
                  <InputField label="Primary Color" name="color" type="color" value={branding.primaryColor} onChange={e => setBranding(p => ({ ...p, primaryColor: e.target.value }))} />
                  <InputField label="Website" name="website" type="url" value={branding.website} onChange={e => setBranding(p => ({ ...p, website: e.target.value }))} />
                </FormRow>
              </div>
            </Card>
          )}

          {/* ── BELT SYSTEM ── */}
          {activeTab === 'belt' && (
            <Card>
              <CardHeader title="Belt System Rules" subtitle="Configure belt progression requirements" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <FormRow>
                  <InputField label="Minimum Classes per Belt Level" name="minClasses" type="number" value={beltRules.minClassesPerBelt} onChange={e => setBeltRules(p => ({ ...p, minClassesPerBelt: e.target.value }))} hint="Classes required before promotion eligibility" />
                  <InputField label="Minimum Months per Level" name="minMonths" type="number" value={beltRules.minMonthsPerBelt} onChange={e => setBeltRules(p => ({ ...p, minMonthsPerBelt: e.target.value }))} hint="Minimum time at current belt before grading" />
                </FormRow>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
                  <Toggle label="Require formal belt examination" name="exam" checked={beltRules.examRequired} onChange={e => setBeltRules(p => ({ ...p, examRequired: e.target.checked }))} />
                  <Toggle label="Require head coach approval for promotion" name="approval" checked={beltRules.coachApproval} onChange={e => setBeltRules(p => ({ ...p, coachApproval: e.target.checked }))} />
                </div>
                <div>
                  <div className="section-title" style={{ marginBottom: 'var(--space-3)' }}>Belt Order</div>
                  <div className="belt-order-list">
                    {['White','Yellow','Orange','Green','Blue','Brown','Red','Black (1st Dan)','Black (2nd Dan)','Black (3rd Dan)'].map((belt, i) => (
                      <div key={belt} className="belt-order-item">
                        <span className="belt-order-item__num">{i + 1}</span>
                        <span className="belt-order-item__name">{belt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* ── NOTIFICATION PREFS ── */}
          {activeTab === 'notif' && (
            <Card>
              <CardHeader title="Notification Preferences" subtitle="Control which notifications are active and their timing" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
                  <Toggle label="Email Notifications" name="emailN" checked={notifPrefs.emailEnabled} onChange={e => setNotifPrefs(p => ({ ...p, emailEnabled: e.target.checked }))} />
                  <Toggle label="SMS Notifications" name="smsN" checked={notifPrefs.smsEnabled} onChange={e => setNotifPrefs(p => ({ ...p, smsEnabled: e.target.checked }))} />
                  <Toggle label="In-App Notifications" name="appN" checked={notifPrefs.appEnabled} onChange={e => setNotifPrefs(p => ({ ...p, appEnabled: e.target.checked }))} />
                </div>
                <InputField label="Overdue Payment Grace Period (days)" name="grace" type="number" value={notifPrefs.overdueThreshold} onChange={e => setNotifPrefs(p => ({ ...p, overdueThreshold: e.target.value }))} hint="Days after due date before marking as overdue" />
              </div>
            </Card>
          )}

          {/* ── EMAIL TEMPLATES ── */}
          {activeTab === 'email' && (
            <Card>
              <CardHeader title="Email Templates" subtitle="Customize automated email message content" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                {emailTemplates.map(t => (
                  <div key={t.id}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <Mail size={14} style={{ color: 'var(--red-primary)' }} />{t.label}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      <InputField
                        label="Subject"
                        name={`subj_${t.id}`}
                        value={t.subject}
                        onChange={e => updateEmailTemplate(t.id, 'subject', e.target.value)}
                      />
                      <TextareaField
                        label="Body"
                        name={`body_${t.id}`}
                        value={t.body}
                        onChange={e => updateEmailTemplate(t.id, 'body', e.target.value)}
                        rows={5}
                        hint="Variables: {athlete_name} {athlete_id} {amount} {due_date} {first_class_date} {new_belt}"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* ── SMS TEMPLATES ── */}
          {activeTab === 'sms' && (
            <Card>
              <CardHeader title="SMS Templates" subtitle="Short message templates for automated SMS" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {smsTemplates.map(t => (
                  <TextareaField
                    key={t.id}
                    label={t.label}
                    name={`sms_${t.id}`}
                    value={t.msg}
                    onChange={e => updateSmsTemplate(t.id, e.target.value)}
                    rows={3}
                    hint={`${t.msg.length}/160 characters`}
                  />
                ))}
              </div>
            </Card>
          )}

          {/* ── SYSTEM PREFS ── */}
          {activeTab === 'system' && (
            <Card>
              <CardHeader title="System Preferences" subtitle="Global system behavior settings" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <FormRow>
                  <SelectField label="Default Timezone" name="tz" options={['America/New_York','America/Los_Angeles','America/Chicago','Europe/London','Asia/Seoul']} value={sysprefs.timezone} onChange={e => setSysprefs(p => ({ ...p, timezone: e.target.value }))} />
                  <SelectField label="Currency" name="currency" options={['USD','EUR','GBP','KRW','AUD']} value={sysprefs.currency} onChange={e => setSysprefs(p => ({ ...p, currency: e.target.value }))} />
                </FormRow>
                <FormRow>
                  <SelectField label="Date Format" name="dateFormat" options={['MM/DD/YYYY','DD/MM/YYYY','YYYY-MM-DD']} value={sysprefs.dateFormat} onChange={e => setSysprefs(p => ({ ...p, dateFormat: e.target.value }))} />
                  <SelectField label="Week Starts On" name="weekStart" options={['Monday','Sunday']} value={sysprefs.weekStart} onChange={e => setSysprefs(p => ({ ...p, weekStart: e.target.value }))} />
                </FormRow>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
                  <Toggle label="Enable maintenance mode" name="maint" checked={sysprefs.maintenanceMode} onChange={e => setSysprefs(p => ({ ...p, maintenanceMode: e.target.checked }))} />
                  <Toggle label="Allow athlete self-registration" name="selfReg" checked={sysprefs.selfRegistration} onChange={e => setSysprefs(p => ({ ...p, selfRegistration: e.target.checked }))} />
                  <Toggle label="Auto-generate invoices on renewal" name="autoInv" checked={sysprefs.autoInvoice} onChange={e => setSysprefs(p => ({ ...p, autoInvoice: e.target.checked }))} />
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConfigPage;
