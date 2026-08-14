import { useState } from 'react';
import { Flag, Send, CheckCircle, XCircle } from 'lucide-react';
import { Card } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import { Table, Th, Td, TableEmpty, AthleteCell, TableActions } from '../../../components/common/Table/Table';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyRecruitmentFlags } from '../../../data/dummyProspects';
import { formatDate } from '../../../utils/formatters';

const RecruitmentFlagsPage = () => {
  const toast = useToast();
  const [flags, setFlags] = useState(dummyRecruitmentFlags);

  const approve = (id) => {
    setFlags(prev => prev.map(f => f.id===id ? {...f, status:'Approved', outreachStatus:'Approved'} : f));
    toast('Recruitment flag approved — ready for outreach', 'success');
  };

  const reject = (id) => {
    setFlags(prev => prev.map(f => f.id===id ? {...f, status:'Rejected', outreachStatus:'Rejected'} : f));
    toast('Recruitment flag rejected', 'success');
  };

  const sendToOutreach = (id) => {
    setFlags(prev => prev.map(f => f.id===id ? {...f, outreachStatus:'Outreach'} : f));
    toast('Prospect sent to Marketing Automation outreach queue', 'success');
  };

  return (
    <div style={{ animation:'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Recruitment Flags</h1><p className="page-subtitle">Opponents flagged by coaches as potential recruits</p></div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
        {flags.map(f => (
          <Card key={f.id} hoverable className={f.priority==='High' ? '' : ''}>
            <div style={{ display:'flex', alignItems:'flex-start', gap:'var(--space-4)' }}>
              <div style={{ width:44, height:44, borderRadius:'var(--radius-lg)', background: f.priority==='High'?'var(--red-subtle)':f.priority==='Medium'?'var(--warning-bg)':'var(--bg-elevated)', border: `1px solid ${f.priority==='High'?'var(--red-border)':f.priority==='Medium'?'var(--warning-border)':'var(--border-primary)'}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, color: f.priority==='High'?'var(--red-primary)':f.priority==='Medium'?'var(--warning)':'var(--text-muted)' }}>
                <Flag size={18} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)', flexWrap:'wrap', marginBottom:'var(--space-2)' }}>
                  <span style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'var(--text-md)', color:'var(--text-primary)' }}>{f.opponent}</span>
                  <StatusBadge status={f.priority} size="sm" />
                  <StatusBadge status={f.outreachStatus} size="sm" />
                </div>
                <div style={{ fontSize:'var(--text-sm)', color:'var(--text-secondary)', marginBottom:'var(--space-2)' }}>
                  <strong>Academy:</strong> {f.currentAcademy} &nbsp;·&nbsp; <strong>Flagged by:</strong> {f.coach} &nbsp;·&nbsp; <strong>Date:</strong> {formatDate(f.dateFlagged)}
                </div>
                <div style={{ fontSize:'var(--text-sm)', color:'var(--text-secondary)', fontStyle:'italic', background:'var(--bg-elevated)', padding:'var(--space-2) var(--space-3)', borderRadius:'var(--radius-md)', borderLeft:'3px solid var(--red-primary)' }}>
                  "{f.reason}"
                </div>
              </div>
              <div style={{ display:'flex', gap:'var(--space-2)', flexShrink:0 }}>
                {f.status === 'Pending' && <>
                  <Button variant="success" size="sm" onClick={()=>approve(f.id)}><CheckCircle size={13}/>Approve</Button>
                  <Button variant="danger" size="sm" onClick={()=>reject(f.id)}><XCircle size={13}/>Reject</Button>
                </>}
                {f.status === 'Approved' && f.outreachStatus !== 'Outreach' && (
                  <Button variant="primary" size="sm" onClick={()=>sendToOutreach(f.id)}><Send size={13}/>Send to Outreach</Button>
                )}
                {f.status === 'Rejected' && <span style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)', padding:'var(--space-2)' }}>Rejected</span>}
                {f.outreachStatus === 'Outreach' && <span style={{ fontSize:'var(--text-xs)', color:'var(--success)', padding:'var(--space-2)' }}>In Outreach ✓</span>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default RecruitmentFlagsPage;
