import { useState } from 'react';
import { dummyAthletes } from '../../../data/dummyAthletes';
import { getDaysInStage, groupBy } from '../../../utils/helpers';
import { getInitials } from '../../../utils/formatters';
import './LifecycleBoardPage.css';

const STAGES = [
  { key:'Trial',   label:'Trial',    colClass:'kanban-col--trial' },
  { key:'Active',  label:'Active',   colClass:'kanban-col--active' },
  { key:'At-Risk', label:'At-Risk',  colClass:'kanban-col--at-risk' },
  { key:'Lapsed',  label:'Lapsed',   colClass:'kanban-col--lapsed' },
  { key:'Alumni',  label:'Alumni',   colClass:'kanban-col--alumni' },
];

const LifecycleBoardPage = () => {
  const [athletes, setAthletes] = useState(dummyAthletes);
  const [dragId, setDragId] = useState(null);
  const grouped = groupBy(athletes, 'lifecycle');

  const handleDragStart = (id) => setDragId(id);
  const handleDrop = (stage) => {
    if (!dragId) return;
    setAthletes(prev => prev.map(a => a.id === dragId ? { ...a, lifecycle: stage, stageEnteredDate: new Date().toISOString() } : a));
    setDragId(null);
  };

  return (
    <div className="lifecycle-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Lifecycle Board</h1>
          <p className="page-subtitle">Drag athletes between lifecycle stages · {athletes.length} total athletes</p>
        </div>
      </div>

      <div className="kanban-board">
        {STAGES.map(({ key, label, colClass }) => {
          const cards = grouped[key] || [];
          return (
            <div
              key={key}
              className={`kanban-col ${colClass}`}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(key)}
            >
              <div className="kanban-col__header">
                <span className="kanban-col__title">{label}</span>
                <span className="kanban-col__count">{cards.length}</span>
              </div>
              <div className="kanban-col__cards">
                {cards.map(a => (
                  <div
                    key={a.id}
                    className="kanban-card"
                    draggable
                    onDragStart={() => handleDragStart(a.id)}
                  >
                    <div className="kanban-card__top">
                      <div className="kanban-card__avatar">{getInitials(a.name)}</div>
                      <div className="kanban-card__name">{a.name}</div>
                    </div>
                    <div className="kanban-card__belt">{a.belt}</div>
                    <div className="kanban-card__row">
                      <span className="kanban-card__branch">{a.branch.split(' ')[0]}</span>
                      <span className="kanban-card__days">{getDaysInStage(a.stageEnteredDate)}d in stage</span>
                    </div>
                  </div>
                ))}
                {cards.length === 0 && (
                  <div style={{ textAlign:'center', padding:'var(--space-6) var(--space-2)', color:'var(--text-muted)', fontSize:'var(--text-xs)', border:'1px dashed var(--border-subtle)', borderRadius:'var(--radius-md)' }}>
                    Drop athletes here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LifecycleBoardPage;
