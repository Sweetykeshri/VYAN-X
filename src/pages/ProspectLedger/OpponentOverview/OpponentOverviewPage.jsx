import { useState } from 'react';
import { Eye, Flag } from 'lucide-react';
import { Table, Th, Td, TableActions, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import SearchBar from '../../../components/common/SearchBar/SearchBar';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyOpponents } from '../../../data/dummyProspects';
import { filterBySearch } from '../../../utils/helpers';
import { formatDate } from '../../../utils/formatters';

const OpponentOverviewPage = () => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [flagF, setFlagF] = useState('All');
  const [viewOpponent, setViewOpponent] = useState(null);

  const filtered = filterBySearch(dummyOpponents, search, ['name', 'academy', 'ageGroup', 'weightCategory', 'belt', 'style'])
    .filter(o => flagF === 'All' || o.flagStatus === flagF);

  const handleFlag = (o) => {
    toast(`${o.name} flagged for recruitment review`, 'success');
    setViewOpponent(null);
  };

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards' }}>
      <div className="page-header">
        <div><h1 className="page-title">Opponent Overview</h1><p className="page-subtitle">Aggregated opponent scouting data · {filtered.length} observed</p></div>
        <SearchBar value={search} onChange={setSearch} placeholder="Search opponents..." />
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
        {['All', 'Recruitment Flag', 'Watch', 'None'].map(f => (
          <button key={f} className={`filter-pill ${flagF === f ? 'filter-pill--active' : ''}`} onClick={() => setFlagF(f)}>{f}</button>
        ))}
      </div>

      <Table>
        <thead>
          <tr>
            <Th>Opponent</Th><Th>Age Group</Th><Th>Weight Category</Th>
            <Th>Belt</Th><Th>Style</Th><Th>Academy / Club</Th>
            <Th>Matches Observed</Th><Th>Last Observed</Th><Th>Flag</Th><Th>Actions</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? <TableEmpty message="No opponents found." /> :
            filtered.map(o => (
              <tr key={o.id}>
                <Td><AthleteCell name={o.name} sub={`Scouted by ${o.coach}`} /></Td>
                <Td muted>{o.ageGroup}</Td>
                <Td muted>{o.weightCategory}</Td>
                <Td><span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>{o.belt}</span></Td>
                <Td muted>{o.style}</Td>
                <Td muted>{o.academy}</Td>
                <Td><span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{o.matchesObserved}</span></Td>
                <Td muted>{formatDate(o.lastObserved)}</Td>
                <Td>
                  {o.flagStatus === 'Recruitment Flag' && <StatusBadge status="High" size="sm" />}
                  {o.flagStatus === 'Watch' && <StatusBadge status="Medium" size="sm" />}
                  {o.flagStatus === 'None' && <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>—</span>}
                </Td>
                <Td>
                  <TableActions>
                    <Button variant="ghost" size="xs" iconOnly title="View scouting details" onClick={() => setViewOpponent(o)}>
                      <Eye size={14} />
                    </Button>
                  </TableActions>
                </Td>
              </tr>
            ))}
        </tbody>
      </Table>

      {/* View Opponent Detail Modal */}
      {viewOpponent && (
        <Modal isOpen={!!viewOpponent} onClose={() => setViewOpponent(null)} title="Opponent Scouting Profile" size="md"
          footer={
            <>
              <Button variant="secondary" onClick={() => setViewOpponent(null)}>Close</Button>
              {viewOpponent.flagStatus !== 'Recruitment Flag' && (
                <Button variant="primary" onClick={() => handleFlag(viewOpponent)}>
                  <Flag size={13} />Flag for Recruitment
                </Button>
              )}
            </>
          }>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-primary)' }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--red-subtle)', border: '2px solid var(--red-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 'var(--text-lg)', color: 'var(--red-primary)' }}>
                {viewOpponent.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>{viewOpponent.name}</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{viewOpponent.academy}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  {viewOpponent.flagStatus === 'Recruitment Flag' && <StatusBadge status="High" size="sm" />}
                  {viewOpponent.flagStatus === 'Watch' && <StatusBadge status="Medium" size="sm" />}
                </div>
              </div>
            </div>
            {[
              ['Age Group', viewOpponent.ageGroup],
              ['Weight Category', viewOpponent.weightCategory],
              ['Belt Rank', viewOpponent.belt],
              ['Fighting Style', viewOpponent.style],
              ['Current Academy', viewOpponent.academy],
              ['Matches Observed', viewOpponent.matchesObserved],
              ['Last Observed', formatDate(viewOpponent.lastObserved)],
              ['Scouted By', viewOpponent.coach],
              ['Flag Status', viewOpponent.flagStatus],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OpponentOverviewPage;
