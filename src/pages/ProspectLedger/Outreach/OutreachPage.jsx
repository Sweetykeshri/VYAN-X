import { useState } from 'react';
import { ArrowRight, Send } from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { formatDate, getInitials } from '../../../utils/formatters';
import { useToast } from '../../../components/common/Toast/Toast';

/* Outreach pipeline data — formerly sourced from dummyRecruitmentFlags */
const OUTREACH_PROSPECTS = [
  { id: 'REC-001', opponent: 'Jin-Soo Kwon',    currentAcademy: 'Dragon Fire TKD',  coach: 'Master Kim', reason: 'Exceptional technique, high medal record. Strong U18 fighter.', dateFlagged: '2026-07-15', priority: 'High',   outreachStatus: 'Outreach' },
  { id: 'REC-002', opponent: 'Abdul Rahman',     currentAcademy: 'Gulf Warriors',     coach: 'Master Kim', reason: 'Dominant power kicks. Looking to relocate to NY area.',         dateFlagged: '2026-08-01', priority: 'High',   outreachStatus: 'Reviewed' },
  { id: 'REC-003', opponent: 'Yosef Ben-David',  currentAcademy: 'Tel Aviv Fighters', coach: 'Master Kim', reason: 'Versatile athlete, expressed interest at tournament.',           dateFlagged: '2026-08-05', priority: 'Medium', outreachStatus: 'Flagged' },
];

const PIPELINE_STAGES = [
  { key: 'Flagged',   label: 'Flagged',   color: 'var(--text-muted)' },
  { key: 'Reviewed',  label: 'Reviewed',  color: 'var(--info)' },
  { key: 'Approved',  label: 'Approved',  color: 'var(--warning)' },
  { key: 'Outreach',  label: 'Outreach',  color: 'var(--red-primary)' },
  { key: 'Contacted', label: 'Contacted', color: 'var(--success)' },
  { key: 'Converted', label: 'Converted', color: 'var(--success)' },
];

const OutreachPage = () => {
  const toast = useToast();
  const [prospects, setProspects] = useState(OUTREACH_PROSPECTS);
  const [viewProspect, setViewProspect] = useState(null);

  const advance = (id) => {
    const stageKeys = PIPELINE_STAGES.map(s => s.key);
    setProspects(prev => prev.map(p => {
      if (p.id !== id) return p;
      const idx = stageKeys.indexOf(p.outreachStatus);
      if (idx < stageKeys.length - 1) {
        const next = stageKeys[idx + 1];
        toast(`${p.opponent} moved to "${next}"`, 'success');
        return { ...p, outreachStatus: next };
      }
      return p;
    }));
    setViewProspect(null);
  };

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">Prospect Outreach Pipeline</h1><p className="page-subtitle">Track recruitment prospects from flag to conversion</p></div>
      </div>

      {/* Pipeline visual */}
      <Card>
        <CardHeader title="Outreach Pipeline" subtitle="Current stage distribution" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', overflowX: 'auto', padding: 'var(--space-2) 0' }}>
          {PIPELINE_STAGES.map((stage, i) => {
            const count = prospects.filter(p => p.outreachStatus === stage.key).length;
            return (
              <div key={stage.key} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexShrink: 0 }}>
                <div style={{ textAlign: 'center', minWidth: 90 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: count > 0 ? `${stage.color}22` : 'var(--bg-elevated)', border: `2px solid ${count > 0 ? stage.color : 'var(--border-primary)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-2)', fontWeight: 800, fontSize: 'var(--text-lg)', color: count > 0 ? stage.color : 'var(--text-muted)', transition: 'all 0.2s' }}>{count}</div>
                  <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: count > 0 ? stage.color : 'var(--text-muted)' }}>{stage.label}</div>
                </div>
                {i < PIPELINE_STAGES.length - 1 && <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Prospect cards */}
      <div>
        <h2 className="section-title">All Prospects</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {prospects.map(p => {
            const currentStage = PIPELINE_STAGES.find(s => s.key === p.outreachStatus);
            const isLast = p.outreachStatus === 'Converted';
            return (
              <Card key={p.id} hoverable style={{ cursor: 'pointer' }} onClick={() => setViewProspect(p)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--red-subtle)', border: '1px solid var(--red-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--red-primary)', flexShrink: 0 }}>
                    {getInitials(p.opponent)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{p.opponent}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {p.currentAcademy} · Flagged by {p.coach} · {formatDate(p.dateFlagged)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                    <StatusBadge status={p.priority} size="sm" />
                    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: currentStage?.color || 'var(--text-muted)', background: `${currentStage?.color || 'var(--text-muted)'}22`, padding: '2px 10px', borderRadius: 'var(--radius-full)', border: `1px solid ${currentStage?.color || 'var(--border-primary)'}` }}>
                      {p.outreachStatus}
                    </span>
                    {!isLast && (
                      <Button variant="ghost" size="xs" title="Advance pipeline stage"
                        onClick={e => { e.stopPropagation(); advance(p.id); }}>
                        <ArrowRight size={13} />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Prospect Detail Modal */}
      {viewProspect && (
        <Modal isOpen={!!viewProspect} onClose={() => setViewProspect(null)} title="Prospect Detail" size="md"
          footer={
            <>
              <Button variant="secondary" onClick={() => setViewProspect(null)}>Close</Button>
              {viewProspect.outreachStatus !== 'Converted' && (
                <Button variant="primary" onClick={() => advance(viewProspect.id)}>
                  <ArrowRight size={13} />Advance Stage
                </Button>
              )}
            </>
          }>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {[
              ['Name', viewProspect.opponent],
              ['Current Academy', viewProspect.currentAcademy],
              ['Flagged By', viewProspect.coach],
              ['Date Flagged', formatDate(viewProspect.dateFlagged)],
              ['Priority', viewProspect.priority],
              ['Current Stage', viewProspect.outreachStatus],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
            <div style={{ padding: 'var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--red-primary)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
              "{viewProspect.reason}"
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OutreachPage;
