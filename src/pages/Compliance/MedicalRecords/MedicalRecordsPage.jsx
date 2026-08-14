import { useState } from 'react';
import { AlertTriangle, Eye, ShieldAlert } from 'lucide-react';
import { Table, Th, Td, TableActions, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import Modal from '../../../components/common/Modal/Modal';
import { dummyMedicalRecords } from '../../../data/dummyCompliance';
import { filterBySearch } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatters';

const MedicalRecordsPage = () => {
  const [search, setSearch] = useState('');
  const [flagF, setFlagF] = useState('All');
  const [viewRecord, setViewRecord] = useState(null);

  const filtered = filterBySearch(dummyMedicalRecords, search, ['athlete','flagDetail','allergies','emergencyContact'])
    .filter(r => flagF === 'All' || (flagF==='Flagged' ? r.medicalFlag : !r.medicalFlag));

  const flaggedCount = dummyMedicalRecords.filter(r => r.medicalFlag).length;

  return (
    <div style={{ animation:'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Medical Records</h1><p className="page-subtitle">Secure athlete health and emergency information</p></div>
        <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
          {flaggedCount > 0 && (
            <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', padding:'0.375rem 0.75rem', background:'var(--error-bg)', border:'1px solid var(--error-border)', borderRadius:'var(--radius-md)' }}>
              <ShieldAlert size={14} style={{ color:'var(--red-primary)' }} />
              <span style={{ fontSize:'var(--text-xs)', color:'var(--red-primary)', fontWeight:600 }}>{flaggedCount} medical flags active</span>
            </div>
          )}
          <SearchBar value={search} onChange={setSearch} placeholder="Search records..." />
        </div>
      </div>

      <div style={{ display:'flex', gap:'var(--space-2)', marginBottom:'var(--space-4)' }}>
        {['All','Flagged','Clear'].map(f => (
          <button key={f} className={`filter-pill ${flagF===f?'filter-pill--active':''}`} onClick={() => setFlagF(f)}>{f}</button>
        ))}
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Athlete</Th><Th>Medical Flag</Th><Th>Allergy Alert</Th>
            <Th>Emergency Contact</Th><Th>Last Updated</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? <TableEmpty /> :
            filtered.map(r => (
              <tr key={r.id}>
                <Td><AthleteCell name={r.athlete} sub={r.athleteId} /></Td>
                <Td>
                  {r.medicalFlag
                    ? <div style={{ display:'flex', alignItems:'center', gap:'var(--space-2)' }}>
                        <AlertTriangle size={13} style={{ color:'var(--red-primary)', flexShrink:0 }} />
                        <span style={{ fontSize:'var(--text-xs)', color:'var(--red-primary)', fontWeight:600, maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.flagDetail}</span>
                      </div>
                    : <span style={{ fontSize:'var(--text-xs)', color:'var(--success)', fontWeight:500 }}>✓ Clear</span>}
                </Td>
                <Td>
                  {r.allergies && r.allergies !== 'None'
                    ? <span style={{ fontSize:'var(--text-xs)', color:'var(--warning)', fontWeight:600, background:'var(--warning-bg)', padding:'2px 8px', borderRadius:'var(--radius-full)', border:'1px solid var(--warning-border)' }}>{r.allergies}</span>
                    : <span style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)' }}>None</span>}
                </Td>
                <Td>
                  <div style={{ fontSize:'var(--text-sm)', color:'var(--text-primary)', fontWeight:500 }}>{r.emergencyContact}</div>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)' }}>{r.emergencyPhone}</div>
                </Td>
                <Td muted>{formatDate(r.lastUpdated)}</Td>
                <Td>
                  <TableActions>
                    <Button variant="ghost" size="xs" iconOnly title="View full record" onClick={()=>setViewRecord(r)}><Eye size={14}/></Button>
                  </TableActions>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      {viewRecord && (
        <Modal isOpen={!!viewRecord} onClose={() => setViewRecord(null)} title="Medical Record" size="md">
          <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
            {viewRecord.medicalFlag && (
              <div style={{ display:'flex', alignItems:'flex-start', gap:'var(--space-3)', padding:'var(--space-3)', background:'var(--error-bg)', border:'1px solid var(--error-border)', borderRadius:'var(--radius-md)' }}>
                <AlertTriangle size={16} style={{ color:'var(--red-primary)', flexShrink:0, marginTop:1 }} />
                <div>
                  <div style={{ fontWeight:700, color:'var(--red-primary)', fontSize:'var(--text-sm)' }}>Medical Flag Active</div>
                  <div style={{ fontSize:'var(--text-sm)', color:'var(--red-primary)', marginTop:2 }}>{viewRecord.flagDetail}</div>
                </div>
              </div>
            )}
            {[
              ['Athlete', viewRecord.athlete],
              ['Athlete ID', viewRecord.athleteId],
              ['Allergies', viewRecord.allergies],
              ['Emergency Contact', viewRecord.emergencyContact],
              ['Emergency Phone', viewRecord.emergencyPhone],
              ['Last Updated', formatDate(viewRecord.lastUpdated)],
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'0.5rem 0', borderBottom:'1px solid var(--border-subtle)' }}>
                <span style={{ fontSize:'var(--text-sm)', color:'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize:'var(--text-sm)', fontWeight:500, color:'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MedicalRecordsPage;
