import { useState, useEffect, useRef } from 'react';
import {
  Video, Camera, Upload, Cloud, LayoutGrid, Monitor,
  CheckCircle, Brain, Play, RotateCcw, Eye, AlertTriangle
} from 'lucide-react';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { Table, Th, Td, TableEmpty, AthleteCell } from '../../../components/common/Table/Table';
import Button from '../../../components/common/Button/Button';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';
import Modal from '../../../components/common/Modal/Modal';
import { SelectField } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import {
  TkdKickIcon, TkdBeltIcon, TkdSparringIcon,
  TkdMedalIcon, TkdAthleteIcon, TkdPoomsaeIcon, TkdTargetIcon
} from '../../../components/common/TkdIcons/TkdIcons';
import { skillHistory } from '../../../data/dummyAssessments';
import { dummyAthletes } from '../../../data/dummyAthletes';
import { formatDate } from '../../../utils/formatters';
import './SkillAssessmentPage.css';

/* ── Input method definitions ── */
const INPUT_METHODS = [
  {
    id:    'live',
    label: 'Live Capture',
    icon:  '🎥',
    desc:  'Use device camera in real time',
    hint:  'Requires camera permission. Streams directly to AI.',
  },
  {
    id:    'gallery',
    label: 'Gallery Upload',
    icon:  '📁',
    desc:  'Upload a video file from device',
    hint:  'MP4, MOV, AVI up to 500 MB. Supports 4K.',
  },
  {
    id:    'multi',
    label: 'Multi-Angle',
    icon:  '📐',
    desc:  'Combine 2–4 camera angles',
    hint:  'Upload multiple synchronized clips for 3D analysis.',
  },
  {
    id:    'academy',
    label: 'Academy Camera',
    icon:  '🏫',
    desc:  'Pull from facility CCTV / IP cameras',
    hint:  'Integrates with Axis, Hikvision, Dahua feeds.',
  },
  {
    id:    'cloud',
    label: 'Cloud Import',
    icon:  '☁️',
    desc:  'Import from Google Drive, Dropbox, YouTube',
    hint:  'Paste a shareable link or connect your cloud storage.',
  },
];

const TECHNIQUES = [
  'Roundhouse Kick (Dollyeo Chagi)',
  'Front Kick (Ap Chagi)',
  'Side Kick (Yeop Chagi)',
  'Back Kick (Dwi Chagi)',
  'Axe Kick (Naeryeo Chagi)',
  'Hook Kick (Huryeo Chagi)',
  'Spinning Heel Kick (Dwi Huryeo Chagi)',
  'Jump Front Kick (Twio Ap Chagi)',
  'Poomsae — Taegeuk 1 Jang',
  'Poomsae — Taegeuk 4 Jang',
  'Sparring Sequence',
];

const AI_STEPS = [
  { id: 'extract',  label: 'Extracting video frames' },
  { id: 'pose',     label: 'Running pose estimation (MediaPipe)' },
  { id: 'angle',    label: 'Computing joint angles & velocity' },
  { id: 'score',    label: 'Scoring form, power, balance, speed' },
  { id: 'report',   label: 'Generating AI analysis report' },
];

/* ── Taekwondo technique icon mapping ── */
const TECHNIQUE_ICON = {
  'Roundhouse Kick (Dollyeo Chagi)':       TkdKickIcon,
  'Front Kick (Ap Chagi)':                 TkdKickIcon,
  'Side Kick (Yeop Chagi)':                TkdKickIcon,
  'Back Kick (Dwi Chagi)':                 TkdKickIcon,
  'Axe Kick (Naeryeo Chagi)':              TkdKickIcon,
  'Hook Kick (Huryeo Chagi)':              TkdKickIcon,
  'Spinning Heel Kick (Dwi Huryeo Chagi)': TkdSparringIcon,
  'Jump Front Kick (Twio Ap Chagi)':       TkdKickIcon,
  'Poomsae — Taegeuk 1 Jang':             TkdPoomsaeIcon,
  'Poomsae — Taegeuk 4 Jang':             TkdPoomsaeIcon,
  'Sparring Sequence':                     TkdSparringIcon,
};

const scoreColor = (s) =>
  s >= 85 ? 'var(--success)' : s >= 70 ? 'var(--info)' : s >= 55 ? 'var(--warning)' : 'var(--red-primary)';

const gradeCssKey = (g) => g?.replace('+', 'p').replace('-', 'm') || 'B';

/* Score ring (SVG) */
const ScoreRing = ({ score, label, color }) => {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="score-ring-wrap">
      <div className="score-ring">
        <svg viewBox="0 0 80 80" width="80" height="80">
          <circle className="score-ring__bg" cx="40" cy="40" r={r} />
          <circle className="score-ring__fg" cx="40" cy="40" r={r}
            stroke={color || scoreColor(score)}
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="score-ring__text">
          <span className="score-ring__value" style={{ color: color || scoreColor(score) }}>{score}</span>
          <span className="score-ring__label">/100</span>
        </div>
      </div>
      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────── */

const SkillAssessmentPage = () => {
  const toast = useToast();

  /* Form state */
  const [method,    setMethod]    = useState(null);
  const [athlete,   setAthlete]   = useState('');
  const [technique, setTechnique] = useState('');

  /* Upload state */
  const [uploadState, setUploadState] = useState('idle'); // idle | uploading | processing | complete | error
  const [uploadPct,   setUploadPct]   = useState(0);
  const [aiStep,      setAiStep]      = useState(0);
  const [fileName,    setFileName]    = useState('');
  const uploadTimerRef  = useRef(null);
  const processTimerRef = useRef(null);

  /* Live result for latest run */
  const [liveResult, setLiveResult] = useState(null);

  /* History */
  const [history] = useState(skillHistory);
  const [viewResult, setViewResult] = useState(null);
  const [histFilter, setHistFilter] = useState('All');

  const athletes        = ['All', ...new Set(history.map(h => h.athlete))];
  const filteredHistory = histFilter === 'All' ? history : history.filter(h => h.athlete === histFilter);

  /* ── Cleanup on unmount ── */
  useEffect(() => {
    return () => {
      clearInterval(uploadTimerRef.current);
      clearInterval(processTimerRef.current);
    };
  }, []);

  /* ── Start upload simulation ── */
  const startUpload = () => {
    if (!method)    { toast('Choose a video input method', 'error'); return; }
    if (!athlete)   { toast('Select an athlete', 'error'); return; }
    if (!technique) { toast('Select a technique to assess', 'error'); return; }

    const name = method === 'live'    ? 'live_capture.mp4'
               : method === 'gallery' ? 'athlete_footage.mp4'
               : method === 'multi'   ? 'multi_angle_bundle.zip'
               : method === 'academy' ? 'academy_cam_feed.mp4'
               :                       'cloud_import.mp4';

    setFileName(name);
    setUploadPct(0);
    setUploadState('uploading');
    setAiStep(0);
    setLiveResult(null);

    /* Simulate upload 0→100 over ~3 s */
    uploadTimerRef.current = setInterval(() => {
      setUploadPct(p => {
        if (p >= 100) {
          clearInterval(uploadTimerRef.current);
          beginProcessing();
          return 100;
        }
        return Math.min(p + randomBetween(8, 18), 100);
      });
    }, 300);
  };

  const randomBetween = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  /* ── AI processing ── */
  const beginProcessing = () => {
    setUploadState('processing');
    setAiStep(0);
    let step = 0;
    processTimerRef.current = setInterval(() => {
      step++;
      setAiStep(step);
      if (step >= AI_STEPS.length) {
        clearInterval(processTimerRef.current);
        setTimeout(showResult, 600);
      }
    }, 900);
  };

  /* ── Show AI result ── */
  const showResult = () => {
    const form    = randomBetween(70, 96);
    const power   = randomBetween(68, 94);
    const balance = randomBetween(72, 96);
    const speed   = randomBetween(65, 92);
    const overall = Math.round((form + power + balance + speed) / 4);
    const grade   = overall >= 90 ? 'A+' : overall >= 80 ? 'A' : overall >= 70 ? 'B' : overall >= 60 ? 'B' : 'C';

    setLiveResult({ form, power, balance, speed, overall, grade,
      athlete, technique, method,
      aiNotes: 'AI analysis complete. See score breakdown below. Flagged: ' + (form < 75 ? 'form requires attention.' : 'no issues detected.'),
    });
    setUploadState('complete');
    toast('AI analysis complete!', 'success');
  };

  /* ── Reset ── */
  const resetFlow = () => {
    clearInterval(uploadTimerRef.current);
    clearInterval(processTimerRef.current);
    setUploadState('idle');
    setUploadPct(0);
    setAiStep(0);
    setLiveResult(null);
    setFileName('');
  };

  /* ── Stats ── */
  const avgScore = Math.round(history.reduce((s, h) => s + h.overallScore, 0) / history.length);
  const unreviewed = history.filter(h => !h.coachReviewed).length;

  return (
    <div className="skill-page">

      {/* ── Page header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Skill Assessment</h1>
          <p className="page-subtitle">AI-powered technique analysis · {history.length} assessments on record</p>
        </div>
        {uploadState !== 'idle' && (
          <Button variant="secondary" onClick={resetFlow}><RotateCcw size={14} />New Assessment</Button>
        )}
      </div>

      {/* ── Summary stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <StatCard label="Assessments"    value={history.length}       icon={<TkdKickIcon size={18}/>}      iconColor="red" />
        <StatCard label="Avg Score"      value={`${avgScore}/100`}    icon={<TkdMedalIcon size={18}/>}     iconColor="blue" />
        <StatCard label="Pending Review" value={unreviewed}           icon={<TkdAthleteIcon size={18}/>}   iconColor="amber" alert={unreviewed > 0} />
        <StatCard label="Techniques"     value={TECHNIQUES.length}    icon={<TkdPoomsaeIcon size={18}/>}   iconColor="gray" />
      </div>

      {/* ══════════════════════════════════════
          SECTION A — Video input + submission
         ══════════════════════════════════════ */}
      {uploadState === 'idle' && (
        <Card style={{ marginBottom: 'var(--space-5)' }}>
          <CardHeader title="New Skill Assessment" subtitle="Choose how you want to provide the video for AI analysis" />

          {/* Step 1 — Method selection */}
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--red-primary)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--text-xs)', fontWeight: 800, flexShrink: 0 }}>1</span>
              Select video input method
            </div>
            <div className="input-method-grid">
              {INPUT_METHODS.map(m => (
                <div
                  key={m.id}
                  className={`input-method-card ${method === m.id ? 'input-method-card--active' : ''}`}
                  onClick={() => setMethod(m.id)}
                >
                  <div className="input-method-card__icon">{m.icon}</div>
                  <div className="input-method-card__label">{m.label}</div>
                  <div className="input-method-card__desc">{m.desc}</div>
                </div>
              ))}
            </div>
            {method && (
              <div style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{INPUT_METHODS.find(m2 => m2.id === method)?.label}:</strong>{' '}
                {INPUT_METHODS.find(m2 => m2.id === method)?.hint}
              </div>
            )}
          </div>

          {/* Step 2 — Athlete & technique */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--red-primary)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--text-xs)', fontWeight: 800, flexShrink: 0 }}>2</span>
                Select athlete
              </div>
              <SelectField
                name="athlete"
                value={athlete}
                onChange={e => setAthlete(e.target.value)}
                placeholder="Choose athlete..."
                options={dummyAthletes.map(a => ({ value: a.name, label: `${a.name} (${a.belt})` }))}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-2)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--red-primary)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--text-xs)', fontWeight: 800, flexShrink: 0 }}>3</span>
                Select technique
              </div>
              <SelectField
                name="technique"
                value={technique}
                onChange={e => setTechnique(e.target.value)}
                placeholder="Choose technique..."
                options={TECHNIQUES}
              />
            </div>
          </div>

          {/* Step 3 — Upload / start area */}
          <div>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--red-primary)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--text-xs)', fontWeight: 800, flexShrink: 0 }}>4</span>
              {method === 'live' ? 'Start live capture' : method === 'academy' ? 'Connect academy camera' : 'Upload video'}
            </div>

            <div
              className={`upload-area ${method ? 'upload-area--active' : ''}`}
              onClick={method ? startUpload : undefined}
            >
              <div className="upload-area__icon-ring">
                {method === 'live'    && <Video size={28} style={{ color: method ? 'var(--red-primary)' : 'var(--text-muted)' }} />}
                {method === 'gallery' && <Upload size={28} style={{ color: method ? 'var(--red-primary)' : 'var(--text-muted)' }} />}
                {method === 'multi'   && <LayoutGrid size={28} style={{ color: method ? 'var(--red-primary)' : 'var(--text-muted)' }} />}
                {method === 'academy' && <Monitor size={28} style={{ color: method ? 'var(--red-primary)' : 'var(--text-muted)' }} />}
                {method === 'cloud'   && <Cloud size={28} style={{ color: method ? 'var(--red-primary)' : 'var(--text-muted)' }} />}
                {!method              && <Camera size={28} style={{ color: 'var(--text-muted)' }} />}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, color: method ? 'var(--red-primary)' : 'var(--text-muted)' }}>
                {!method
                  ? 'Choose an input method above'
                  : method === 'live'
                    ? 'Click to start live capture'
                    : method === 'academy'
                      ? 'Click to connect academy camera'
                      : method === 'cloud'
                        ? 'Click to import from cloud'
                        : 'Click to select video file'}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                {method ? INPUT_METHODS.find(m => m.id === method)?.hint : 'Supports MP4, MOV, AVI — up to 500 MB'}
              </div>
              {method && athlete && technique && (
                <Button variant="primary" size="lg" onClick={e => { e.stopPropagation(); startUpload(); }}>
                  <Play size={16} />Begin AI Assessment
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* ══════════════════════════════════════
          SECTION B — Upload progress
         ══════════════════════════════════════ */}
      {uploadState === 'uploading' && (
        <Card style={{ marginBottom: 'var(--space-5)' }}>
          <CardHeader title="Uploading Video" subtitle={`${method ? INPUT_METHODS.find(m => m.id === method)?.label : ''} · ${athlete} · ${technique}`} />
          <div className="upload-progress">
            <div className="upload-progress__header">
              <div className="upload-progress__filename">
                <Video size={15} style={{ color: 'var(--red-primary)' }} />
                {fileName}
              </div>
              <span className="upload-progress__pct">{uploadPct}%</span>
            </div>
            <div className="upload-progress__track">
              <div className="upload-progress__fill" style={{ width: `${uploadPct}%` }} />
            </div>
            <div className="upload-progress__status">
              <span className="sync-dot sync-dot--syncing" style={{ background: 'var(--red-primary)', animation: 'pulse 1s ease infinite' }} />
              {uploadPct < 100 ? `Uploading… ${uploadPct}%` : 'Upload complete — preparing for AI processing'}
            </div>
          </div>
        </Card>
      )}

      {/* ══════════════════════════════════════
          SECTION C — AI processing state
         ══════════════════════════════════════ */}
      {uploadState === 'processing' && (
        <Card style={{ marginBottom: 'var(--space-5)' }}>
          <div className="ai-processing">
            <div className="ai-processing__ring">
              <div className="ai-processing__ring-outer" />
              <div className="ai-processing__ring-inner" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-1)' }}>
              <div className="ai-processing__label">AI Analysis in Progress</div>
              <div className="ai-processing__sub">
                Analysing <strong>{technique}</strong> for <strong>{athlete}</strong> using our pose-estimation model.
              </div>
            </div>
            <div className="ai-processing__steps">
              {AI_STEPS.map((s, i) => {
                const state = i < aiStep ? 'done' : i === aiStep ? 'active' : 'pending';
                return (
                  <div key={s.id} className={`ai-step ai-step--${state}`}>
                    <span className={`ai-step__dot`} />
                    {i < aiStep && <CheckCircle size={12} />}
                    {i === aiStep && <Brain size={12} style={{ animation: 'pulse 1s ease infinite' }} />}
                    {s.label}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* ══════════════════════════════════════
          SECTION D — AI result
         ══════════════════════════════════════ */}
      {uploadState === 'complete' && liveResult && (
        <Card style={{ marginBottom: 'var(--space-5)' }}>
          <CardHeader
            title="AI Assessment Complete"
            subtitle={`${liveResult.athlete} · ${liveResult.technique} · ${INPUT_METHODS.find(m => m.id === liveResult.method)?.label}`}
            action={<Button variant="secondary" size="sm" onClick={resetFlow}><RotateCcw size={13} />New Assessment</Button>}
          />

          {/* Score rings */}
          <div style={{ display: 'flex', gap: 'var(--space-6)', justifyContent: 'center', flexWrap: 'wrap', padding: 'var(--space-5) 0', borderBottom: '1px solid var(--border-subtle)', marginBottom: 'var(--space-5)' }}>
            <ScoreRing score={liveResult.overall} label="Overall"   color={scoreColor(liveResult.overall)} />
            <ScoreRing score={liveResult.form}    label="Form"      color="var(--info)" />
            <ScoreRing score={liveResult.power}   label="Power"     color="var(--red-primary)" />
            <ScoreRing score={liveResult.balance} label="Balance"   color="var(--success)" />
            <ScoreRing score={liveResult.speed}   label="Speed"     color="var(--warning)" />
          </div>

          {/* Grade + AI notes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
            <div style={{ textAlign: 'center' }}>
              <span className={`grade-badge grade-badge--${gradeCssKey(liveResult.grade)}`} style={{ width: 60, height: 60, fontSize: 'var(--text-2xl)' }}>{liveResult.grade}</span>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 6 }}>Grade</div>
            </div>
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--red-primary)' }}>
              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>AI Feedback</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', lineHeight: 1.7 }}>{liveResult.aiNotes}</div>
            </div>
          </div>
        </Card>
      )}

      {/* ══════════════════════════════════════
          SECTION E — Historical results
         ══════════════════════════════════════ */}
      <Card>
        <CardHeader
          title="Assessment History"
          subtitle={`${history.length} completed assessments`}
          action={
            <SelectField
              name="histFilter"
              value={histFilter}
              onChange={e => setHistFilter(e.target.value)}
              options={athletes}
              style={{ minWidth: 160 }}
            />
          }
        />
        <Table>
          <thead>
            <tr>
              <Th>Athlete</Th>
              <Th>Date</Th>
              <Th>Technique</Th>
              <Th>Input Method</Th>
              <Th>Form</Th>
              <Th>Power</Th>
              <Th>Balance</Th>
              <Th>Speed</Th>
              <Th>Overall</Th>
              <Th>Grade</Th>
              <Th>Coach Review</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.length === 0 ? (
              <TableEmpty message="No skill assessments found." />
            ) : filteredHistory.map(r => (
              <tr key={r.id}>
                <Td><AthleteCell name={r.athlete} sub={r.athleteId} /></Td>
                <Td muted>{formatDate(r.date)}</Td>
                <Td>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--text-primary)', maxWidth: 160, display: 'flex', alignItems: 'center', gap: 5, overflow: 'hidden' }}>
                    {(() => { const TI = TECHNIQUE_ICON[r.technique]; return TI ? <TI size={13} color="var(--olive)" /> : null; })()}
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.technique}</span>
                  </span>
                </Td>
                <Td muted>{r.videoMethod}</Td>
                <Td><span style={{ fontWeight: 700, color: scoreColor(r.formScore) }}>{r.formScore}</span></Td>
                <Td><span style={{ fontWeight: 700, color: scoreColor(r.powerScore) }}>{r.powerScore}</span></Td>
                <Td><span style={{ fontWeight: 700, color: scoreColor(r.balanceScore) }}>{r.balanceScore}</span></Td>
                <Td><span style={{ fontWeight: 700, color: scoreColor(r.speedScore) }}>{r.speedScore}</span></Td>
                <Td>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'var(--text-md)', color: scoreColor(r.overallScore) }}>{r.overallScore}</span>
                </Td>
                <Td>
                  <span className={`grade-badge grade-badge--${gradeCssKey(r.grade)}`}>{r.grade}</span>
                </Td>
                <Td>
                  {r.coachReviewed
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 'var(--text-xs)', color: 'var(--success)', fontWeight: 600 }}><CheckCircle size={12} />Reviewed</span>
                    : <span style={{ fontSize: 'var(--text-xs)', color: 'var(--warning)', fontWeight: 600 }}>Pending</span>}
                </Td>
                <Td>
                  <Button variant="ghost" size="xs" onClick={() => setViewResult(r)}>
                    <Eye size={13} />View
                  </Button>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      {/* ── Detail modal ── */}
      {viewResult && (
        <Modal
          isOpen={!!viewResult}
          onClose={() => setViewResult(null)}
          title={`Skill Assessment — ${viewResult.athlete}`}
          size="lg"
          footer={<Button variant="secondary" onClick={() => setViewResult(null)}>Close</Button>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* Header banner */}
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-primary)', alignItems: 'center' }}>
              <span className={`grade-badge grade-badge--${gradeCssKey(viewResult.grade)}`} style={{ width: 52, height: 52, fontSize: 'var(--text-xl)' }}>{viewResult.grade}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 800, color: scoreColor(viewResult.overallScore) }}>{viewResult.overallScore}<span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontWeight: 400 }}>/100</span></div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{viewResult.technique} · {formatDate(viewResult.date)} · {viewResult.videoMethod}</div>
              </div>
            </div>

            {/* Score rings */}
            <div style={{ display: 'flex', gap: 'var(--space-4)', justifyContent: 'space-around', flexWrap: 'wrap', padding: 'var(--space-3) 0' }}>
              <ScoreRing score={viewResult.formScore}    label="Form"    color="var(--info)" />
              <ScoreRing score={viewResult.powerScore}   label="Power"   color="var(--red-primary)" />
              <ScoreRing score={viewResult.balanceScore} label="Balance" color="var(--success)" />
              <ScoreRing score={viewResult.speedScore}   label="Speed"   color="var(--warning)" />
            </div>

            {/* Meta */}
            {[
              ['Processing Time', viewResult.processingTime],
              ['Coach Reviewed', viewResult.coachReviewed ? '✓ Reviewed' : 'Pending review'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500, color: 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}

            {/* AI notes */}
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--red-primary)' }}>
              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>AI Feedback</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', lineHeight: 1.7 }}>{viewResult.aiNotes}</div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SkillAssessmentPage;
