import { useState } from 'react';
import { AlertTriangle, Eye, Award, Upload, X } from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import { Table, Th, Td, TableEmpty, AthleteCell, TableActions } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyWaivers, dummyCoachCerts } from '../../../data/dummyCompliance';
import { filterBySearch } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatters';
import './WaiversCertsPage.css';

const WaiversCertsPage = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('waivers');
  const [search, setSearch] = useState('');

  const [waivers, setWaivers] = useState(dummyWaivers);
  const [certs, setCerts] = useState(dummyCoachCerts);

  // View modals
  const [viewWaiver, setViewWaiver] = useState(null);
  const [viewCert, setViewCert] = useState(null);

  // Renew modal
  const [renewCert, setRenewCert] = useState(null);
  const [renewForm, setRenewForm] = useState({ issuedDate: '', expiryDate: '' });

  const expiredWaivers = waivers.filter(w => w.status === 'Expired').length;
  const expiredCerts   = certs.filter(c => c.status === 'Expired').length;
  const expiringSoon   = certs.filter(c => c.status === 'Expiring Soon').length;

  const filteredWaivers = filterBySearch(waivers, search, ['athlete', 'type', 'status']);
  const filteredCerts   = filterBySearch(certs, search, ['coach', 'certification', 'status']);

  const handleRenewOpen = (cert) => {
    setRenewCert(cert);
    setRenewForm({ issuedDate: new Date().toISOString().split('T')[0], expiryDate: '' });
  };

  const handleRenewSave = () => {
    if (!renewForm.expiryDate) { toast('New expiry date is required', 'error'); return; }
    setCerts(prev => prev.map(c =>
      c.id === renewCert.id
        ? { ...c, issuedDate: renewForm.issuedDate, expiryDate: renewForm.expiryDate, status: 'Valid' }
        : c
    ));
    toast(`Certification renewed for ${renewCert.coach}`, 'success');
    setRenewCert(null);
  };

  const handleViewWaiver = (w) => setViewWaiver(w);
  const handleViewCert   = (c) => setViewCert(c);

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">Waivers & Certifications</h1><p className="page-subtitle">Compliance documents and credential management</p></div>
        <SearchBar value={search} onChange={setSearch} placeholder="Search..." />
      </div>

      {/* Alert banner */}
      {(expiredWaivers > 0 || expiredCerts > 0 || expiringSoon > 0) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3) var(--space-4)', background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-5)' }}>
          <AlertTriangle size={16} style={{ color: 'var(--red-primary)', flexShrink: 0 }} />
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--red-primary)', fontWeight: 500 }}>
            {expiredWaivers > 0 && `${expiredWaivers} expired waiver(s) · `}
            {expiredCerts > 0 && `${expiredCerts} expired certification(s) · `}
            {expiringSoon > 0 && `${expiringSoon} certification(s) expiring soon`}
            {' '}— Immediate attention required.
          </span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-primary)', paddingBottom: 'var(--space-3)' }}>
        {[{ id: 'waivers', label: 'Athlete Waivers' }, { id: 'certs', label: 'Coach Certifications' }].map(t => (
          <button key={t.id} className={`filter-pill ${activeTab === t.id ? 'filter-pill--active' : ''}`} onClick={() => { setActiveTab(t.id); setSearch(''); }}>{t.label}</button>
        ))}
      </div>

      {/* Waivers Table */}
      {activeTab === 'waivers' && (
        <Table>
          <thead>
            <tr><Th>Athlete</Th><Th>Waiver Type</Th><Th>Signed Date</Th><Th>Expiry Date</Th><Th>Status</Th><Th>Actions</Th></tr>
          </thead>
          <tbody>
            {filteredWaivers.length === 0 ? <TableEmpty /> :
              filteredWaivers.map(w => (
                <tr key={w.id}>
                  <Td><AthleteCell name={w.athlete} /></Td>
                  <Td muted>{w.type}</Td>
                  <Td muted>{formatDate(w.signedDate)}</Td>
                  <Td>
                    <span style={{ color: w.status === 'Expired' ? 'var(--red-primary)' : w.status === 'Expiring Soon' ? 'var(--warning)' : 'var(--text-primary)', fontWeight: w.status !== 'Valid' ? 700 : 400, fontSize: 'var(--text-sm)' }}>
                      {formatDate(w.expiryDate)}
                    </span>
                  </Td>
                  <Td><StatusBadge status={w.status} showDot /></Td>
                  <Td>
                    <TableActions>
                      <Button variant="ghost" size="xs" iconOnly title="View waiver details" onClick={() => handleViewWaiver(w)}><Eye size={14} /></Button>
                    </TableActions>
                  </Td>
                </tr>
              ))}
          </tbody>
        </Table>
      )}

      {/* Certs Table */}
      {activeTab === 'certs' && (
        <Table>
          <thead>
            <tr><Th>Coach</Th><Th>Certification</Th><Th>Issued Date</Th><Th>Expiry Date</Th><Th>Status</Th><Th>Actions</Th></tr>
          </thead>
          <tbody>
            {filteredCerts.length === 0 ? <TableEmpty /> :
              filteredCerts.map(c => (
                <tr key={c.id}>
                  <Td><AthleteCell name={c.coach} /></Td>
                  <Td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <Award size={13} style={{ color: c.status === 'Expired' ? 'var(--red-primary)' : c.status === 'Expiring Soon' ? 'var(--warning)' : 'var(--success)', flexShrink: 0 }} />
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{c.certification}</span>
                    </div>
                  </Td>
                  <Td muted>{formatDate(c.issuedDate)}</Td>
                  <Td>
                    <span style={{ color: c.status === 'Expired' ? 'var(--red-primary)' : c.status === 'Expiring Soon' ? 'var(--warning)' : 'var(--text-primary)', fontWeight: c.status !== 'Valid' ? 700 : 400, fontSize: 'var(--text-sm)' }}>
                      {formatDate(c.expiryDate)}
                    </span>
                  </Td>
                  <Td><StatusBadge status={c.status} showDot /></Td>
                  <Td>
                    <TableActions>
                      <Button variant="ghost" size="xs" iconOnly title="View certification" onClick={() => handleViewCert(c)}><Eye size={14} /></Button>
                      {(c.status === 'Expired' || c.status === 'Expiring Soon') && (
                        <Button variant="secondary" size="xs" onClick={() => handleRenewOpen(c)}>Renew</Button>
                      )}
                    </TableActions>
                  </Td>
                </tr>
              ))}
          </tbody>
        </Table>
      )}

      {/* View Waiver Modal */}
      {viewWaiver && (
        <Modal isOpen={!!viewWaiver} onClose={() => setViewWaiver(null)} title="Waiver Details" size="sm"
          footer={<><Button variant="secondary" onClick={() => setViewWaiver(null)}>Close</Button><Button onClick={() => { toast(`Waiver PDF for ${viewWaiver.athlete} downloaded`, 'success'); setViewWaiver(null); }}>Download PDF</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: viewWaiver.status === 'Valid' ? 'var(--success-bg)' : 'var(--error-bg)', border: `1px solid ${viewWaiver.status === 'Valid' ? 'var(--success-border)' : 'var(--error-border)'}`, borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{viewWaiver.type}</span>
              <StatusBadge status={viewWaiver.status} />
            </div>
            {[['Athlete', viewWaiver.athlete], ['Waiver Type', viewWaiver.type], ['Signed Date', formatDate(viewWaiver.signedDate)], ['Expiry Date', formatDate(viewWaiver.expiryDate)]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* View Cert Modal */}
      {viewCert && (
        <Modal isOpen={!!viewCert} onClose={() => setViewCert(null)} title="Certification Details" size="sm"
          footer={
            <>
              {(viewCert.status === 'Expired' || viewCert.status === 'Expiring Soon') && (
                <Button variant="primary" onClick={() => { handleRenewOpen(viewCert); setViewCert(null); }}>Renew Now</Button>
              )}
              <Button variant="secondary" onClick={() => setViewCert(null)}>Close</Button>
            </>
          }>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {(viewCert.status === 'Expired' || viewCert.status === 'Expiring Soon') && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3)', background: viewCert.status === 'Expired' ? 'var(--error-bg)' : 'var(--warning-bg)', border: `1px solid ${viewCert.status === 'Expired' ? 'var(--error-border)' : 'var(--warning-border)'}`, borderRadius: 'var(--radius-md)' }}>
                <AlertTriangle size={14} style={{ color: viewCert.status === 'Expired' ? 'var(--red-primary)' : 'var(--warning)' }} />
                <span style={{ fontSize: 'var(--text-xs)', color: viewCert.status === 'Expired' ? 'var(--red-primary)' : 'var(--warning)', fontWeight: 600 }}>{viewCert.status === 'Expired' ? 'This certification has expired' : 'This certification expires soon'}</span>
              </div>
            )}
            {[['Coach', viewCert.coach], ['Certification', viewCert.certification], ['Issued Date', formatDate(viewCert.issuedDate)], ['Expiry Date', formatDate(viewCert.expiryDate)]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Renew Cert Modal */}
      {renewCert && (
        <Modal isOpen={!!renewCert} onClose={() => setRenewCert(null)} title={`Renew Certification — ${renewCert.coach}`} size="sm"
          footer={<><Button variant="secondary" onClick={() => setRenewCert(null)}>Cancel</Button><Button onClick={handleRenewSave}><Upload size={13} />Save Renewal</Button></>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', padding: 'var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
              Renewing: <strong style={{ color: 'var(--text-primary)' }}>{renewCert.certification}</strong>
            </div>
            <FormRow>
              <InputField label="New Issue Date" name="issuedDate" type="date" required value={renewForm.issuedDate} onChange={e => setRenewForm(p => ({ ...p, issuedDate: e.target.value }))} />
              <InputField label="New Expiry Date" name="expiryDate" type="date" required value={renewForm.expiryDate} onChange={e => setRenewForm(p => ({ ...p, expiryDate: e.target.value }))} />
            </FormRow>
            <div className="logo-upload-area" style={{ cursor: 'pointer' }} onClick={() => toast('Certificate document uploaded', 'success')}>
              <Upload size={20} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>Upload new certificate document</span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>PDF, JPG up to 10MB</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default WaiversCertsPage;
