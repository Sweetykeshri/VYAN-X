import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play, Square, Wifi, WifiOff, AlertCircle, Battery, RefreshCw,
  Activity, Zap, TrendingUp, Heart, CheckCircle, AlertTriangle,
  ChevronRight, RotateCcw, Award, Wind
} from 'lucide-react';
import {
  TkdKickIcon, TkdAthleteIcon, TkdBeltIcon,
  TkdSpeedIcon, TkdSparringIcon, TkdMedalIcon
} from '../../../components/common/TkdIcons/TkdIcons';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { SelectField } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { assessmentDevices, fitnessHistory } from '../../../data/dummyAssessments';
import { formatDate } from '../../../utils/formatters';
import './FitnessAssessmentPage.css';

/* ─── constants ─────────────────────────────────────────────────────── */

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const SYNC_ICON = {
  Synced:  <Wifi     size={13} style={{ color: 'var(--success)' }} />,
  Syncing: <RefreshCw size={13} style={{ color: 'var(--warning)', animation: 'spin 1s linear infinite' }} />,
  Offline: <WifiOff   size={13} style={{ color: 'var(--text-muted)' }} />,
  Error:   <AlertCircle size={13} style={{ color: 'var(--red-primary)' }} />,
};

const batteryColor = (pct) =>
  pct > 50 ? 'var(--success)' : pct > 20 ? 'var(--warning)' : 'var(--red-primary)';

const scoreColor = (s) =>
  s >= 85 ? 'var(--success)' : s >= 70 ? 'var(--info)' : s >= 55 ? 'var(--warning)' : 'var(--red-primary)';

const gradeCssKey = (g) => g?.replace('+', 'p').replace('-', 'm') || 'B';

/* Test workflow steps */
const TEST_STEPS = [
  {
    id:       'warmup',
    label:    'Warm-Up',
    duration: 30,           // seconds (shortened for demo)
    icon:     Wind,
    color:    'var(--info)',
    metrics:  ['hr'],
    desc:     'Light movement to prepare the body. Keep heart rate below 120 bpm.',
    hrRange:  [85, 120],
    kickRange:[0, 0],
    reactionRange: [0, 0],
    powerRange:    [0, 0],
  },
  {
    id:       'endurance',
    label:    'Endurance Run',
    duration: 60,
    icon:     TkdSparringIcon,
    color:    'var(--success)',
    metrics:  ['hr', 'kicks'],
    desc:     'Maintain continuous pad work. Focus on sustained output and breathing rhythm.',
    hrRange:  [140, 165],
    kickRange:[25, 35],
    reactionRange: [0, 0],
    powerRange:    [55, 70],
  },
  {
    id:       'power',
    label:    'Power Burst',
    duration: 45,
    icon:     TkdKickIcon,
    color:    'var(--red-primary)',
    metrics:  ['hr', 'kicks', 'power'],
    desc:     'Maximum effort kicks for 45 seconds. Push to peak power output.',
    hrRange:  [170, 195],
    kickRange:[32, 45],
    reactionRange: [0, 0],
    powerRange:    [80, 98],
  },
  {
    id:       'reaction',
    label:    'Reaction Test',
    duration: 40,
    icon:     TkdSpeedIcon,
    color:    'var(--warning)',
    metrics:  ['hr', 'kicks', 'reaction'],
    desc:     'Respond to light pad signals as fast as possible. Measures neural response speed.',
    hrRange:  [155, 180],
    kickRange:[28, 38],
    reactionRange: [260, 380],
    powerRange:    [70, 88],
  },
  {
    id:       'cooldown',
    label:    'Cool-Down',
    duration: 30,
    icon:     Wind,
    color:    'var(--text-secondary)',
    metrics:  ['hr'],
    desc:     'Gentle movement to bring heart rate down. Deep controlled breathing.',
    hrRange:  [100, 130],
    kickRange:[0, 0],
    reactionRange: [0, 0],
    powerRange:    [0, 0],
  },
];

const TOTAL_TEST_DURATION = TEST_STEPS.reduce((s, st) => s + st.duration, 0);

/* Workflow phases */
const PHASE = {
  IDLE:        'idle',
  CONFIRM:     'confirm',     // countdown modal before test
  RUNNING:     'running',     // test in progress
  PROCESSING:  'processing',  // analysing results
  COMPLETE:    'complete',    // result shown
};

/* ─── helpers ────────────────────────────────────────────────────────── */

const fmtTime = (s) => {
  const m  = Math.floor(s / 60).toString().padStart(2, '0');
  const ss = (s % 60).toString().padStart(2, '0');
  return `${m}:${ss}`;
};

const computeGrade = (score) => {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 72) return 'B+';
  if (score >= 63) return 'B';
  if (score >= 54) return 'C';
  return 'D';
};

/* Given elapsed seconds, returns the current step index + seconds inside that step */
const resolveStep = (elapsed) => {
  let cursor = 0;
  for (let i = 0; i < TEST_STEPS.length; i++) {
    if (elapsed < cursor + TEST_STEPS[i].duration) {
      return { stepIndex: i, stepElapsed: elapsed - cursor };
    }
    cursor += TEST_STEPS[i].duration;
  }
  return { stepIndex: TEST_STEPS.length - 1, stepElapsed: TEST_STEPS.at(-1).duration };
};

/* Generate live metrics for the current step */
const genMetrics = (step) => ({
  hr:       step.hrRange[0]       > 0 ? rnd(step.hrRange[0],       step.hrRange[1])       : 0,
  kicks:    step.kickRange[0]     > 0 ? rnd(step.kickRange[0],     step.kickRange[1])     : 0,
  reaction: step.reactionRange[0] > 0 ? rnd(step.reactionRange[0], step.reactionRange[1]) : 0,
  power:    step.powerRange[0]    > 0 ? rnd(step.powerRange[0],    step.powerRange[1])    : 0,
});

/* Compute final scores from per-step captured samples */
const buildResult = (device, samples) => {
  // Flatten all samples that had data
  const hrs        = samples.filter(s => s.hr > 0).map(s => s.hr);
  const kicks      = samples.filter(s => s.kicks > 0).map(s => s.kicks);
  const reactions  = samples.filter(s => s.reaction > 0).map(s => s.reaction);
  const powers     = samples.filter(s => s.power > 0).map(s => s.power);

  const avg = (arr) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const max = (arr) => arr.length ? Math.max(...arr) : 0;

  const hrAvg      = avg(hrs);
  const hrMax      = max(hrs);
  const kickAvg    = avg(kicks);
  const reactionAvg= avg(reactions);

  // Derive component scores (0-100)
  const endurance = Math.min(100, Math.round(((kickAvg - 20) / 25) * 100));
  const power     = avg(powers);
  // Reaction score: lower is better (260ms=100, 450ms=0)
  const reactionScore = reactionAvg > 0
    ? Math.max(0, Math.min(100, Math.round(((450 - reactionAvg) / 190) * 100)))
    : 0;

  const overall   = Math.round((endurance * 0.35 + power * 0.40 + reactionScore * 0.25));
  const overall100 = Math.max(50, Math.min(99, overall));  // clamp to realistic range
  const grade      = computeGrade(overall100);

  return {
    id:            `FIT-NEW-${Date.now()}`,
    athlete:       device.athlete,
    athleteId:     device.athleteId,
    date:          new Date().toISOString().split('T')[0],
    duration:      fmtTime(TOTAL_TEST_DURATION),
    heartRateAvg:  hrAvg,
    heartRateMax:  hrMax,
    kicksPerMin:   kickAvg,
    reactionMs:    reactionAvg || 0,
    enduranceScore: Math.max(50, Math.min(99, endurance)),
    powerScore:     Math.max(50, Math.min(99, power)),
    overallScore:   overall100,
    grade,
    notes:          `AI-computed result. Overall: ${overall100}/100. ${overall100 >= 80 ? 'Strong performance.' : overall100 >= 65 ? 'Good baseline — target endurance improvement.' : 'Below baseline — recommend structured conditioning plan.'}`,
  };
};

/* ─── component ──────────────────────────────────────────────────────── */

const FitnessAssessmentPage = () => {
  const toast = useToast();

  /* ── device panel ── */
  const [devices]        = useState(assessmentDevices);
  const [selectedDevice,  setSelectedDevice]  = useState(null);

  /* ── workflow phase ── */
  const [phase,           setPhase]           = useState(PHASE.IDLE);
  const [countdown,       setCountdown]       = useState(3);    // pre-test 3-2-1

  /* ── running state ── */
  const [elapsed,         setElapsed]         = useState(0);    // total seconds into test
  const [currentMetrics,  setCurrentMetrics]  = useState({ hr: 0, kicks: 0, reaction: 0, power: 0 });
  const samplesRef = useRef([]);   // accumulates one sample/second
  const timerRef   = useRef(null);

  /* ── processing ── */
  const [processStep,     setProcessStep]     = useState(0);
  const processTimerRef = useRef(null);

  /* ── result ── */
  const [liveResult,      setLiveResult]      = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);

  /* ── history ── */
  const [history,         setHistory]         = useState(fitnessHistory);
  const [viewResult,      setViewResult]       = useState(null);
  const [athleteFilter,   setAthleteFilter]   = useState('All');

  const athletes        = ['All', ...new Set(history.map(h => h.athlete))];
  const filteredHistory = athleteFilter === 'All' ? history : history.filter(h => h.athlete === athleteFilter);

  /* ── cleanup ── */
  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearInterval(processTimerRef.current);
  }, []);

  /* ─────────────────────────── STEP 1: Pre-test confirm ─── */
  const handleStartClick = () => {
    if (!selectedDevice)                             { toast('Select a device first', 'error'); return; }
    if (selectedDevice.syncStatus !== 'Synced')      { toast('Device must be Synced to start', 'error'); return; }
    if (selectedDevice.battery < 10)                 { toast('Battery too low — charge device first', 'error'); return; }
    setPhase(PHASE.CONFIRM);
    setCountdown(3);
  };

  /* ─────────────────────────── STEP 2: Countdown ─── */
  useEffect(() => {
    if (phase !== PHASE.CONFIRM) return;
    if (countdown <= 0) { beginTest(); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  /* ─────────────────────────── STEP 3: Running ─── */
  const beginTest = useCallback(() => {
    samplesRef.current = [];
    setElapsed(0);
    setPhase(PHASE.RUNNING);
    toast(`Test started — ${selectedDevice.athlete}`, 'success');
  }, [selectedDevice, toast]);

  useEffect(() => {
    if (phase !== PHASE.RUNNING) { clearInterval(timerRef.current); return; }

    timerRef.current = setInterval(() => {
      setElapsed(prev => {
        const next = prev + 1;

        // Generate metric for current step
        const { stepIndex } = resolveStep(next);
        const step = TEST_STEPS[stepIndex];
        const m = genMetrics(step);
        setCurrentMetrics(m);
        samplesRef.current.push(m);

        // Auto-stop when full duration reached
        if (next >= TOTAL_TEST_DURATION) {
          clearInterval(timerRef.current);
          beginProcessing();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [phase]);

  const manualStop = () => {
    clearInterval(timerRef.current);
    beginProcessing();
  };

  /* ─────────────────────────── STEP 4: Processing ─── */
  const PROCESS_STEPS = [
    'Syncing wearable data…',
    'Extracting heart-rate zones…',
    'Computing kick velocity & power…',
    'Analysing reaction response…',
    'Calculating endurance index…',
    'Generating final score report…',
  ];

  const beginProcessing = () => {
    setPhase(PHASE.PROCESSING);
    setProcessStep(0);
    let i = 0;
    processTimerRef.current = setInterval(() => {
      i++;
      setProcessStep(i);
      if (i >= PROCESS_STEPS.length) {
        clearInterval(processTimerRef.current);
        finishTest();
      }
    }, 600);
  };

  /* ─────────────────────────── STEP 5: Complete ─── */
  const finishTest = () => {
    const result = buildResult(selectedDevice, samplesRef.current);
    setLiveResult(result);
    setHistory(prev => [result, ...prev]);
    setPhase(PHASE.COMPLETE);
    setShowResultModal(true);
    toast('Assessment complete — results saved!', 'success');
  };

  /* ─────────────────────────── RESET ─── */
  const resetWorkflow = () => {
    clearInterval(timerRef.current);
    clearInterval(processTimerRef.current);
    setPhase(PHASE.IDLE);
    setElapsed(0);
    setCurrentMetrics({ hr: 0, kicks: 0, reaction: 0, power: 0 });
    setProcessStep(0);
    setLiveResult(null);
  };

  /* ── Derived display helpers ── */
  const { stepIndex, stepElapsed } = resolveStep(elapsed);
  const currentStep   = TEST_STEPS[stepIndex] ?? TEST_STEPS.at(-1);
  const StepIcon      = currentStep.icon;
  const stepProgress  = Math.round((stepElapsed / currentStep.duration) * 100);
  const overallProgress = Math.round((elapsed / TOTAL_TEST_DURATION) * 100);

  /* ── Stats ── */
  const syncedCount  = devices.filter(d => d.syncStatus === 'Synced').length;
  const avgScore     = Math.round(history.reduce((s, h) => s + h.overallScore, 0) / history.length);
  const topPerformer = [...history].sort((a, b) => b.overallScore - a.overallScore)[0]?.athlete;

  /* ─────────────────────────── RENDER ─── */
  return (
    <div className="fitness-page">

      {/* ── Page header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Fitness Assessment</h1>
          <p className="page-subtitle">Wearable-powered performance testing · {devices.length} devices registered</p>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          {phase === PHASE.IDLE && (
            <Button variant="primary" onClick={handleStartClick} disabled={!selectedDevice}>
              <Play size={14} />Start Test
            </Button>
          )}
          {phase === PHASE.RUNNING && (
            <Button variant="danger" onClick={manualStop}>
              <Square size={14} />End Test Early
            </Button>
          )}
          {(phase === PHASE.COMPLETE || phase === PHASE.PROCESSING) && (
            <Button variant="secondary" onClick={resetWorkflow}>
              <RotateCcw size={14} />New Test
            </Button>
          )}
        </div>
      </div>

      {/* ── Summary stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Synced Devices"  value={`${syncedCount}/${devices.length}`} icon={<Wifi size={18}/>}                    iconColor="green" />
        <StatCard label="Tests Recorded"  value={history.length}                     icon={<TkdKickIcon size={18}/>}             iconColor="red" />
        <StatCard label="Avg Score"       value={`${avgScore}/100`}                  icon={<TkdMedalIcon size={18}/>}            iconColor="blue" />
        <StatCard label="Top Performer"   value={topPerformer?.split(' ')[0] || '—'} icon={<TkdAthleteIcon size={18}/>}         iconColor="amber" />
      </div>

      {/* ══════════════════════════════════════════════════════════════
          SECTION A — Device grid (always visible unless test running)
         ══════════════════════════════════════════════════════════════ */}
      {phase !== PHASE.RUNNING && phase !== PHASE.PROCESSING && (
        <Card style={{ marginBottom: 'var(--space-5)' }}>
          <CardHeader
            title="Wearable Device Sync Status"
            subtitle={
              phase === PHASE.IDLE
                ? 'Select a synced device to begin a fitness test'
                : phase === PHASE.COMPLETE
                  ? `Last test: ${liveResult?.athlete} — ${liveResult?.date}`
                  : ''
            }
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast('Devices refreshed', 'success')}
                disabled={phase !== PHASE.IDLE && phase !== PHASE.COMPLETE}
              >
                <RefreshCw size={13} />Refresh
              </Button>
            }
          />
          <div className="wearable-grid">
            {devices.map(d => {
              const canSelect = d.syncStatus === 'Synced' && (phase === PHASE.IDLE || phase === PHASE.COMPLETE);
              const isSelected = selectedDevice?.id === d.id;
              return (
                <div
                  key={d.id}
                  className={[
                    'wearable-card',
                    isSelected      ? 'wearable-card--selected' : '',
                    !canSelect      ? 'wearable-card--offline'  : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => canSelect && setSelectedDevice(isSelected ? null : d)}
                  style={{ cursor: canSelect ? 'pointer' : 'default' }}
                  title={canSelect ? `Select ${d.athlete}` : `${d.syncStatus} — unavailable`}
                >
                  <div className="wearable-card__header">
                    <span className="wearable-card__band">{d.bandId}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span className={`sync-dot sync-dot--${d.syncStatus.toLowerCase()}`} />
                      {SYNC_ICON[d.syncStatus]}
                    </span>
                  </div>
                  <div className="wearable-card__athlete">{d.athlete}</div>
                  <div className="wearable-card__meta"><StatusBadge status={d.syncStatus} size="sm" /></div>
                  <div className="battery-bar">
                    <Battery size={12} style={{ color: batteryColor(d.battery), flexShrink: 0 }} />
                    <div className="battery-bar__track">
                      <div className="battery-bar__fill" style={{ width: `${d.battery}%`, background: batteryColor(d.battery) }} />
                    </div>
                    <span className="battery-bar__pct" style={{ color: batteryColor(d.battery) }}>{d.battery}%</span>
                  </div>
                  {isSelected && (
                    <div style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--red-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle size={11} /> Selected
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Nudge when nothing is selected */}
          {phase === PHASE.IDLE && !selectedDevice && (
            <div style={{ marginTop: 'var(--space-2)', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-card)', border: '1px dashed var(--border-primary)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', textAlign: 'center' }}>
              Select a synced device above, then click <strong style={{ color: 'var(--text-secondary)' }}>Start Test</strong>
            </div>
          )}
        </Card>
      )}

      {/* ════════════════════════════════════════════════════
          SECTION B — Test workflow stepper (idle + complete)
         ════════════════════════════════════════════════════ */}
      {(phase === PHASE.IDLE || phase === PHASE.COMPLETE) && (
        <Card style={{ marginBottom: 'var(--space-5)' }}>
          <CardHeader
            title="Test Workflow"
            subtitle={`${TEST_STEPS.length} steps · ${fmtTime(TOTAL_TEST_DURATION)} total duration`}
          />
          <div className="workflow-steps">
            {TEST_STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.id} className="workflow-step">
                  <div className="workflow-step__icon" style={{ background: `${s.color}18`, border: `1px solid ${s.color}44`, color: s.color }}>
                    <Icon size={18} />
                  </div>
                  <div className="workflow-step__body">
                    <div className="workflow-step__label">{s.label}</div>
                    <div className="workflow-step__meta">{fmtTime(s.duration)} · {s.desc}</div>
                  </div>
                  {i < TEST_STEPS.length - 1 && (
                    <ChevronRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0, marginLeft: 'var(--space-1)' }} />
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* ═══════════════════════════════════════════════
          SECTION C — Active test panel
         ═══════════════════════════════════════════════ */}
      {phase === PHASE.RUNNING && (
        <div className="test-arena" style={{ marginBottom: 'var(--space-5)' }}>

          {/* Top bar: overall progress + timer */}
          <div className="test-arena__topbar">
            <div className="test-arena__athlete">
              <span className="test-arena__athlete-dot" />
              {selectedDevice?.athlete} — {selectedDevice?.bandId}
            </div>
            <div className="test-timer__clock">{fmtTime(elapsed)}</div>
            <div className="test-arena__progress-wrap">
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Overall {overallProgress}%</span>
              <div className="test-arena__progress-bar">
                <div className="test-arena__progress-fill" style={{ width: `${overallProgress}%` }} />
              </div>
            </div>
          </div>

          {/* Step indicator row */}
          <div className="test-step-row">
            {TEST_STEPS.map((s, i) => {
              const Icon  = s.icon;
              const isDone    = i < stepIndex;
              const isActive  = i === stepIndex;
              return (
                <div key={s.id} className={['test-step-pill', isDone ? 'test-step-pill--done' : '', isActive ? 'test-step-pill--active' : ''].filter(Boolean).join(' ')}>
                  {isDone
                    ? <CheckCircle size={13} />
                    : <Icon size={13} />}
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>

          {/* Current step card */}
          <div className="current-step-card" style={{ borderColor: currentStep.color }}>
            <div className="current-step-card__header">
              <div className="current-step-card__icon" style={{ background: `${currentStep.color}20`, color: currentStep.color }}>
                <StepIcon size={22} />
              </div>
              <div>
                <div className="current-step-card__name" style={{ color: currentStep.color }}>{currentStep.label}</div>
                <div className="current-step-card__desc">{currentStep.desc}</div>
              </div>
              <div className="current-step-card__countdown">
                <span className="current-step-card__countdown-num" style={{ color: currentStep.color }}>
                  {currentStep.duration - stepElapsed}s
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>remaining</span>
              </div>
            </div>
            {/* Step progress bar */}
            <div className="current-step-card__bar">
              <div className="current-step-card__bar-fill" style={{ width: `${stepProgress}%`, background: currentStep.color }} />
            </div>
          </div>

          {/* Live metrics grid */}
          <div className="test-timer__metrics">
            {[
              { label: 'Heart Rate',  value: currentMetrics.hr       || '—', unit: 'bpm',  color: 'var(--red-primary)',  active: currentStep.hrRange[0] > 0 },
              { label: 'Kicks / Min', value: currentMetrics.kicks    || '—', unit: '/min', color: 'var(--info)',          active: currentStep.kickRange[0] > 0 },
              { label: 'Reaction',    value: currentMetrics.reaction || '—', unit: 'ms',   color: 'var(--warning)',       active: currentStep.reactionRange[0] > 0 },
              { label: 'Power Index', value: currentMetrics.power    || '—', unit: '%',    color: 'var(--success)',       active: currentStep.powerRange[0] > 0 },
            ].map(m => (
              <div key={m.label} className="live-metric" style={{ opacity: m.active ? 1 : 0.35 }}>
                <div className="live-metric__value" style={{ color: m.active ? m.color : 'var(--text-muted)' }}>
                  {m.value}
                  {m.active && <span className="live-metric__unit">{m.unit}</span>}
                </div>
                <div className="live-metric__label">{m.label}</div>
                {!m.active && <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 2 }}>not measured this step</div>}
              </div>
            ))}
          </div>

          <Button variant="danger" onClick={manualStop} size="sm">
            <Square size={13} />End Test Early
          </Button>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          SECTION D — Processing state
         ═══════════════════════════════════════════════ */}
      {phase === PHASE.PROCESSING && (
        <div className="processing-panel" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="processing-panel__spinner-wrap">
            <div className="processing-panel__ring" />
            <div className="processing-panel__ring processing-panel__ring--inner" />
          </div>
          <div className="processing-panel__title">Analysing Results</div>
          <div className="processing-panel__sub">Processing wearable data for <strong>{selectedDevice?.athlete}</strong></div>
          <div className="processing-panel__steps">
            {PROCESS_STEPS.map((label, i) => {
              const state = i < processStep ? 'done' : i === processStep ? 'active' : 'pending';
              return (
                <div key={i} className={`proc-step proc-step--${state}`}>
                  <span className="proc-step__dot" />
                  {i < processStep && <CheckCircle size={12} />}
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          SECTION E — Completion banner (after modal is closed)
         ═══════════════════════════════════════════════════════ */}
      {phase === PHASE.COMPLETE && liveResult && !showResultModal && (
        <div className="complete-banner" style={{ marginBottom: 'var(--space-5)' }}>
          <CheckCircle size={20} style={{ color: 'var(--success)' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
              Assessment complete — {liveResult.athlete}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 2 }}>
              Overall score: <strong style={{ color: scoreColor(liveResult.overallScore) }}>{liveResult.overallScore}/100</strong> · Grade: <strong>{liveResult.grade}</strong> · {liveResult.date}
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setShowResultModal(true)}>
            <Award size={13} />View Result
          </Button>
          <Button variant="ghost" size="sm" onClick={resetWorkflow}>
            <RotateCcw size={13} />New Test
          </Button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────
          Historical results table — always visible
         ────────────────────────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="Historical Fitness Results"
          subtitle={`${history.length} tests recorded`}
          action={
            <SelectField
              name="athleteFilter"
              value={athleteFilter}
              onChange={e => setAthleteFilter(e.target.value)}
              options={athletes}
              style={{ minWidth: 160 }}
            />
          }
        />
        <Table>
          <thead>
            <tr>
              <Th>Athlete</Th><Th>Date</Th><Th>Duration</Th>
              <Th>HR Avg</Th><Th>Kicks/Min</Th><Th>Reaction</Th>
              <Th>Endurance</Th><Th>Power</Th><Th>Overall</Th><Th>Grade</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.length === 0 ? (
              <TableEmpty message="No fitness results found." />
            ) : filteredHistory.map(r => (
              <tr key={r.id}>
                <Td><AthleteCell name={r.athlete} sub={r.athleteId} /></Td>
                <Td muted>{formatDate(r.date)}</Td>
                <Td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-primary)' }}>{r.duration}</span></Td>
                <Td>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Heart size={11} style={{ color: 'var(--red-primary)' }} />
                    <span style={{ fontWeight: 600 }}>{r.heartRateAvg}</span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>bpm</span>
                  </span>
                </Td>
                <Td><span style={{ fontWeight: 600 }}>{r.kicksPerMin}</span><span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>/min</span></Td>
                <Td><span style={{ fontWeight: 600 }}>{r.reactionMs || '—'}</span>{r.reactionMs > 0 && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>ms</span>}</Td>
                <Td>
                  <div className="score-bar">
                    <div className="score-bar__track"><div className="score-bar__fill" style={{ width: `${r.enduranceScore}%`, background: scoreColor(r.enduranceScore) }} /></div>
                    <span className="score-bar__num" style={{ color: scoreColor(r.enduranceScore) }}>{r.enduranceScore}</span>
                  </div>
                </Td>
                <Td>
                  <div className="score-bar">
                    <div className="score-bar__track"><div className="score-bar__fill" style={{ width: `${r.powerScore}%`, background: scoreColor(r.powerScore) }} /></div>
                    <span className="score-bar__num" style={{ color: scoreColor(r.powerScore) }}>{r.powerScore}</span>
                  </div>
                </Td>
                <Td><span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'var(--text-md)', color: scoreColor(r.overallScore) }}>{r.overallScore}</span></Td>
                <Td><span className={`grade-badge grade-badge--${gradeCssKey(r.grade)}`}>{r.grade}</span></Td>
                <Td><Button variant="ghost" size="xs" onClick={() => setViewResult(r)}>View</Button></Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      {/* ═══════════════════════════════════════════════
          MODAL A — Pre-test countdown
         ═══════════════════════════════════════════════ */}
      <Modal
        isOpen={phase === PHASE.CONFIRM}
        onClose={() => { setPhase(PHASE.IDLE); }}
        title="Preparing Test"
        size="sm"
        footer={
          <Button variant="secondary" onClick={() => setPhase(PHASE.IDLE)}>Cancel</Button>
        }
      >
        <div style={{ textAlign: 'center', padding: 'var(--space-4) 0' }}>
          <div style={{ fontSize: '5rem', fontFamily: 'var(--font-display)', fontWeight: 900, color: 'var(--red-primary)', lineHeight: 1, transition: 'all 0.3s ease' }}>
            {countdown > 0 ? countdown : '▶'}
          </div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: 'var(--space-3)' }}>
            {countdown > 0 ? 'Test starting in…' : 'Go!'}
          </div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
            Athlete: <strong>{selectedDevice?.athlete}</strong><br />
            Device: <strong>{selectedDevice?.bandId}</strong>
          </div>

          {/* Test overview */}
          <div style={{ marginTop: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', textAlign: 'left' }}>
            {TEST_STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <Icon size={14} style={{ color: s.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 'var(--text-xs)', color: 'var(--text-primary)', fontWeight: 500 }}>{s.label}</span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{fmtTime(s.duration)}</span>
                </div>
              );
            })}
            <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontWeight: 600, paddingRight: 'var(--space-3)', marginTop: 2 }}>
              Total: {fmtTime(TOTAL_TEST_DURATION)}
            </div>
          </div>
        </div>
      </Modal>

      {/* ═══════════════════════════════════════════════
          MODAL B — Final result
         ═══════════════════════════════════════════════ */}
      {liveResult && (
        <Modal
          isOpen={showResultModal}
          onClose={() => setShowResultModal(false)}
          title={`Assessment Result — ${liveResult.athlete}`}
          size="md"
          footer={
            <>
              <Button variant="secondary" onClick={() => { setShowResultModal(false); resetWorkflow(); }}>
                <RotateCcw size={13} />New Test
              </Button>
              <Button onClick={() => setShowResultModal(false)}>
                <Award size={13} />Done
              </Button>
            </>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>

            {/* Score hero */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)', padding: 'var(--space-5)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-xl)', border: `2px solid ${scoreColor(liveResult.overallScore)}44` }}>
              <span className={`grade-badge grade-badge--${gradeCssKey(liveResult.grade)}`} style={{ width: 64, height: 64, fontSize: '1.75rem', borderRadius: 'var(--radius-lg)' }}>
                {liveResult.grade}
              </span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 900, color: scoreColor(liveResult.overallScore), lineHeight: 1 }}>
                  {liveResult.overallScore}
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontWeight: 400 }}>/100</span>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Overall Score · Duration {liveResult.duration} · {liveResult.date}
                </div>
              </div>
            </div>

            {/* 4 quick stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-3)' }}>
              {[
                { label: 'HR Average', value: `${liveResult.heartRateAvg} bpm`, color: 'var(--red-primary)' },
                { label: 'HR Maximum', value: `${liveResult.heartRateMax} bpm`, color: 'var(--red-dark)' },
                { label: 'Kicks / Min', value: `${liveResult.kicksPerMin}/min`, color: 'var(--info)' },
                { label: 'Reaction Time', value: liveResult.reactionMs > 0 ? `${liveResult.reactionMs} ms` : '—', color: 'var(--warning)' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ padding: 'var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Sub-score bars */}
            {[
              ['Endurance', liveResult.enduranceScore],
              ['Power',     liveResult.powerScore],
            ].map(([label, score]) => (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: scoreColor(score) }}>{score}/100</span>
                </div>
                <div style={{ height: 10, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ height: '100%', width: `${score}%`, background: scoreColor(score), borderRadius: 'var(--radius-full)', transition: 'width 0.6s ease' }} />
                </div>
              </div>
            ))}

            {/* AI notes */}
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--red-primary)' }}>
              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>AI Analysis</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', lineHeight: 1.7 }}>{liveResult.notes}</div>
            </div>

            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center' }}>
              ✓ Result saved to historical records
            </div>
          </div>
        </Modal>
      )}

      {/* ═══════════════════════════════════════════════
          MODAL C — History detail viewer
         ═══════════════════════════════════════════════ */}
      {viewResult && (
        <Modal
          isOpen={!!viewResult}
          onClose={() => setViewResult(null)}
          title={`Fitness Result — ${viewResult.athlete}`}
          size="md"
          footer={<Button variant="secondary" onClick={() => setViewResult(null)}>Close</Button>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-primary)' }}>
              <span className={`grade-badge grade-badge--${gradeCssKey(viewResult.grade)}`} style={{ width: 52, height: 52, fontSize: 'var(--text-xl)' }}>{viewResult.grade}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 800, color: scoreColor(viewResult.overallScore) }}>
                  {viewResult.overallScore}<span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontWeight: 400 }}>/100</span>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Overall Score · {formatDate(viewResult.date)} · {viewResult.duration}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-3)' }}>
              {[
                ['HR Average', `${viewResult.heartRateAvg} bpm`],
                ['HR Maximum', `${viewResult.heartRateMax} bpm`],
                ['Kicks / Min', `${viewResult.kicksPerMin}/min`],
                ['Reaction Time', viewResult.reactionMs > 0 ? `${viewResult.reactionMs} ms` : '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: 'var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 2 }}>{k}</div>
                  <div style={{ fontSize: 'var(--text-md)', fontWeight: 700, color: 'var(--text-primary)' }}>{v}</div>
                </div>
              ))}
            </div>
            {[['Endurance', viewResult.enduranceScore], ['Power', viewResult.powerScore]].map(([label, score]) => (
              <div key={label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: scoreColor(score) }}>{score}/100</span>
                </div>
                <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ height: '100%', width: `${score}%`, background: scoreColor(score), borderRadius: 'var(--radius-full)', transition: 'width 0.5s ease' }} />
                </div>
              </div>
            ))}
            {viewResult.notes && (
              <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--red-primary)' }}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Coach Notes</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', lineHeight: 1.6 }}>{viewResult.notes}</div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default FitnessAssessmentPage;
