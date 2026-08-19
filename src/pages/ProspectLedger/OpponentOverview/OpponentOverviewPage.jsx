import { useState, useRef } from 'react';
import {
  Upload, Plus, Download, Target, Crosshair, Video
} from 'lucide-react';
import { Card, CardHeader } from '../../../components/common/Card/Card';
import Button from '../../../components/common/Button/Button';
import Modal from '../../../components/common/Modal/Modal';
import { InputField, SelectField, FormRow } from '../../../components/forms/InputField/InputField';
import { useToast } from '../../../components/common/Toast/Toast';
import { dummyOpponents } from '../../../data/dummyProspects';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './OpponentOverviewPage.css';

/* ─── colour helpers ─────────────────────────────────────────── */
const strengthColor = (p) => p >= 75 ? '#16A34A' : p >= 60 ? '#D97706' : '#7C7B2A';
const weaknessColor = (p) => p >= 50 ? '#7C7B2A' : p >= 40 ? '#D97706' : '#16A34A';
const successColor  = (r) => r >= 70 ? '#16A34A' : r >= 50 ? '#D97706' : '#7C7B2A';

/* ─── PDF generator ──────────────────────────────────────────── */
const generatePDF = async (opp, toast) => {
  try {
    toast('Generating PDF…', 'info');

    /* Dynamic import so jspdf is only loaded when needed */
    const { jsPDF } = await import('jspdf');

    const doc  = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W    = 210;   // A4 width mm
    const PAD  = 14;    // horizontal margin
    const CW   = W - PAD * 2;
    let   y    = PAD;

    /* ── colour helpers (CMYK-safe hex → rgb array) ── */
    const RED   = [225, 6, 0];
    const WHITE = [255, 255, 255];
    const DARK  = [20, 20, 20];
    const GREY  = [80, 80, 80];
    const LGREY = [160, 160, 160];
    const CARD  = [28, 28, 28];

    const setRGB  = (arr) => doc.setTextColor(...arr);
    const setFill = (arr) => doc.setFillColor(...arr);
    const setDraw = (arr) => doc.setDrawColor(...arr);

    /* ─── Helper: section header ─── */
    const sectionHeader = (title) => {
      y += 3;
      setFill(RED);
      doc.rect(PAD, y, 3, 6, 'F');
      setRGB(WHITE);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(title.toUpperCase(), PAD + 5, y + 4.5);
      y += 10;
    };

    /* ─── Helper: horizontal rule ─── */
    const rule = (color = [40, 40, 40]) => {
      setDraw(color);
      doc.setLineWidth(0.2);
      doc.line(PAD, y, W - PAD, y);
      y += 4;
    };

    /* ─── Helper: two-column key-value row ─── */
    const kvRow = (label, value, colX = PAD, colW = CW / 2) => {
      setRGB(LGREY);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.text(label, colX, y);
      setRGB(WHITE);
      doc.setFont('helvetica', 'bold');
      doc.text(String(value), colX + colW * 0.45, y);
      y += 5;
    };

    /* ─── Helper: progress bar ─── */
    const progressBar = (label, pct, barColor, labelWidth = 55) => {
      setRGB(LGREY);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.text(label, PAD, y + 3);
      const bx = PAD + labelWidth;
      const bw = CW - labelWidth - 12;
      const bh = 3;
      setFill([40, 40, 40]);
      doc.rect(bx, y + 1, bw, bh, 'F');
      setFill(barColor);
      doc.rect(bx, y + 1, Math.max(bw * pct / 100, 1), bh, 'F');
      setRGB(WHITE);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(`${pct}%`, bx + bw + 2, y + 3.5);
      y += 6.5;
    };

    /* ──────────────────────────────────────────────────────
       PAGE 1 — Header banner
       ────────────────────────────────────────────────────── */
    setFill(DARK);
    doc.rect(0, 0, W, 297, 'F');     // full dark bg

    /* red top stripe */
    setFill(RED);
    doc.rect(0, 0, W, 18, 'F');

    /* logo text */
    setRGB(WHITE);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('VYAN-X', PAD, 12);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    setRGB([255, 200, 200]);
    doc.text('TAEKWONDO AI', PAD + 26, 12);

    /* report title */
    setRGB(WHITE);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('OPPONENT ANALYSIS REPORT', W - PAD, 8, { align: 'right' });
    doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}`, W - PAD, 13, { align: 'right' });

    y = 24;

    /* ─── Athlete identity block ─── */
    setFill(CARD);
    doc.rect(PAD, y, CW, 28, 'F');
    setDraw([50, 50, 50]);
    doc.setLineWidth(0.3);
    doc.rect(PAD, y, CW, 28, 'S');

    /* left red accent bar */
    setFill(RED);
    doc.rect(PAD, y, 3, 28, 'F');

    /* avatar circle */
    const initials = opp.name.split(' ').map(n => n[0]).join('').slice(0, 2);
    setFill([60, 10, 5]);
    doc.circle(PAD + 20, y + 14, 10, 'F');
    setRGB(WHITE);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(initials, PAD + 20, y + 17, { align: 'center' });

    /* name + meta */
    setRGB(WHITE);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(opp.name, PAD + 34, y + 10);

    setRGB(LGREY);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`${opp.academy}`, PAD + 34, y + 16);
    doc.text(`${opp.ageGroup}  ·  ${opp.weightCategory}  ·  ${opp.belt}`, PAD + 34, y + 21);

    /* right badges */
    setFill(RED);
    doc.rect(W - PAD - 44, y + 6, 40, 7, 'F');
    setRGB(WHITE);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${opp.fightStyle} STYLE`, W - PAD - 24, y + 11.5, { align: 'center' });

    setFill([30, 50, 30]);
    doc.rect(W - PAD - 44, y + 16, 40, 7, 'F');
    setRGB([100, 220, 100]);
    doc.text(`WIN RATE  ${opp.winRate}%`, W - PAD - 24, y + 21.5, { align: 'center' });

    y += 34;

    /* ─── Summary stats row ─── */
    const stats = [
      ['Matches',   opp.matchesObserved],
      ['Wins',      opp.wins],
      ['Win Rate',  `${opp.winRate}%`],
      ['Pts Scored',opp.totalPointsScored],
      ['Pts Conced',opp.totalPointsConceded],
      ['Stance',    opp.dominantStance],
    ];
    const sw = CW / stats.length;
    stats.forEach((s, i) => {
      const sx = PAD + sw * i;
      setFill(i % 2 === 0 ? [24, 24, 24] : [28, 28, 28]);
      doc.rect(sx, y, sw, 14, 'F');
      setRGB(WHITE);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(String(s[1]), sx + sw / 2, y + 7, { align: 'center' });
      setRGB(LGREY);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.text(s[0], sx + sw / 2, y + 12, { align: 'center' });
    });
    y += 18;

    /* ─── Strengths ─── */
    sectionHeader('Strengths');
    opp.strengths.forEach(s => {
      const hex = strengthColor(s.pct);
      const c   = hex === '#16A34A' ? [22, 163, 74] : hex === '#D97706' ? [217, 119, 6] : [225, 6, 0];
      progressBar(s.name, s.pct, c);
    });
    y += 2;

    /* ─── Weaknesses ─── */
    sectionHeader('Weaknesses');
    opp.weaknesses.forEach(w => {
      const hex = weaknessColor(w.pct);
      const c   = hex === '#7C7B2A' ? [225, 6, 0] : hex === '#D97706' ? [217, 119, 6] : [22, 163, 74];
      progressBar(w.name, w.pct, c);
    });
    y += 2;

    /* ─── Attack zone distribution ─── */
    sectionHeader('Attack Zone Distribution');
    const zoneColors = { Head: RED, Body: [22, 163, 74], Chest: [37, 99, 235], Legs: [217, 119, 6] };
    opp.attackZones.forEach(z => {
      const c = zoneColors[z.zone] || RED;
      progressBar(z.zone, z.pct, c, 28);
    });
    y += 2;

    /* ─── Preferred techniques ─── */
    sectionHeader('Preferred Techniques');
    /* table header */
    setFill([35, 35, 35]);
    doc.rect(PAD, y, CW, 6, 'F');
    setRGB(LGREY);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('Technique',   PAD + 2,           y + 4);
    doc.text('Usage %',     PAD + CW * 0.62,    y + 4, { align: 'right' });
    doc.text('Success Rate',PAD + CW,           y + 4, { align: 'right' });
    y += 7;

    opp.techniques.forEach((t, idx) => {
      if (idx % 2 === 0) { setFill([22, 22, 22]); doc.rect(PAD, y - 1, CW, 6, 'F'); }
      const sc = successColor(t.successRate);
      const sc2 = sc === '#16A34A' ? [22, 163, 74] : sc === '#D97706' ? [217, 119, 6] : [225, 6, 0];

      setRGB(WHITE);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`✕  ${t.name}`, PAD + 2, y + 3.5);

      setRGB(LGREY);
      doc.setFont('helvetica', 'bold');
      doc.text(`${t.usage}%`, PAD + CW * 0.62, y + 3.5, { align: 'right' });

      setRGB(sc2);
      doc.text(`${t.successRate}%`, PAD + CW, y + 3.5, { align: 'right' });
      y += 6;
    });
    y += 3;

    /* ──────────────────────────────────────────────────────
       Check if we need a new page
       ────────────────────────────────────────────────────── */
    if (y > 220) {
      doc.addPage();
      setFill(DARK);
      doc.rect(0, 0, W, 297, 'F');
      setFill(RED);
      doc.rect(0, 0, W, 5, 'F');
      y = 14;
    }

    /* ─── Recent Matches ─── */
    sectionHeader('Recent Matches');
    /* header */
    setFill([35, 35, 35]);
    doc.rect(PAD, y, CW, 6, 'F');
    setRGB(LGREY);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    const mCols = [PAD + 2, PAD + 28, PAD + 65, PAD + 88, PAD + 108];
    ['Date', 'Opponent', 'Result', 'Score', 'Tournament'].forEach((h, i) => {
      doc.text(h, mCols[i], y + 4);
    });
    y += 7;

    opp.recentMatches.forEach((m, idx) => {
      if (idx % 2 === 0) { setFill([22, 22, 22]); doc.rect(PAD, y - 1, CW, 6, 'F'); }
      setRGB([225, 6, 0]);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.text(m.date, mCols[0], y + 3.5);

      setRGB(WHITE);
      doc.text(m.opponent, mCols[1], y + 3.5);

      const rc = m.result === 'Win' ? [22, 163, 74] : [225, 6, 0];
      setRGB(rc);
      doc.setFont('helvetica', 'bold');
      doc.text(m.result, mCols[2], y + 3.5);

      setRGB(LGREY);
      doc.setFont('helvetica', 'normal');
      doc.text(m.score, mCols[3], y + 3.5);
      doc.text(m.tournament, mCols[4], y + 3.5);
      y += 6;
    });
    y += 4;

    /* ─── Athlete Profile ─── */
    sectionHeader('Athlete Profile');
    const leftInfo  = [
      ['Age',        opp.age ? `${opp.age} Years` : '22 Years'],
      ['Height',     opp.height || '168 cm'],
      ['Belt / Rank',opp.belt],
      ['Experience', opp.experience || '5+ Years'],
    ];
    const rightInfo = [
      ['Style',          opp.style],
      ['Dominant Stance',opp.dominantStance],
      ['Win Rate',       `${opp.winRate}%`],
      ['Matches',        opp.totalMatches],
    ];
    const startY = y;
    leftInfo.forEach(([k, v]) => kvRow(k, v, PAD, CW / 2));
    y = startY;
    rightInfo.forEach(([k, v]) => kvRow(k, v, PAD + CW / 2, CW / 2));
    y = startY + leftInfo.length * 5 + 4;

    /* achievements */
    if (opp.achievements?.length) {
      setRGB(LGREY);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'bold');
      doc.text('Achievements', PAD, y);
      y += 5;
      opp.achievements.forEach(a => {
        const medal = a.medal === 'gold' ? '🥇' : a.medal === 'silver' ? '🥈' : '🥉';
        setRGB(LGREY);
        doc.setFont('helvetica', 'normal');
        doc.text(`${medal}  ${a.title}`, PAD + 2, y);
        y += 5;
      });
    }
    y += 4;

    /* ─── Performance Trend ─── */
    sectionHeader('Performance Trend');
    if (opp.performanceTrend.length) {
      const tw  = CW;
      const th  = 28;
      const tx  = PAD;
      const ty  = y;
      const maxV = 30;

      setFill([22, 22, 22]);
      doc.rect(tx, ty, tw, th, 'F');

      /* gridlines */
      setDraw([40, 40, 40]);
      doc.setLineWidth(0.15);
      [0, 0.25, 0.5, 0.75, 1].forEach(frac => {
        const gy = ty + th - frac * th;
        doc.line(tx, gy, tx + tw, gy);
        setRGB(GREY);
        doc.setFontSize(6);
        doc.text(String(Math.round(frac * maxV)), tx - 1, gy + 1, { align: 'right' });
      });

      const pts = opp.performanceTrend;
      const xStep = tw / (pts.length - 1 || 1);

      const plotLine = (key, color, dashFlag) => {
        doc.setLineWidth(dashFlag ? 0.4 : 0.5);
        setDraw(color);
        pts.forEach((p, i) => {
          const px = tx + i * xStep;
          const py = ty + th - (p[key] / maxV) * th;
          if (i === 0) doc.moveTo ? doc.moveTo(px, py) : null;
          if (i > 0) {
            const px0 = tx + (i - 1) * xStep;
            const py0 = ty + th - (pts[i - 1][key] / maxV) * th;
            doc.line(px0, py0, px, py);
          }
          /* dot */
          setFill(color);
          doc.circle(px, py, 1.2, 'F');
          /* label */
          setRGB(color);
          doc.setFontSize(6.5);
          doc.setFont('helvetica', 'bold');
          doc.text(String(p[key]), px, py - 2, { align: 'center' });
        });
      };

      plotLine('scored',   RED,            false);
      plotLine('conceded', [37, 99, 235],  true);

      /* x-axis labels */
      pts.forEach((p, i) => {
        setRGB(LGREY);
        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.text(p.month, tx + i * xStep, ty + th + 5, { align: 'center' });
      });

      /* legend */
      setFill(RED);
      doc.rect(tx, ty + th + 9, 4, 2, 'F');
      setRGB(LGREY);
      doc.setFontSize(6.5);
      doc.text('Points Scored', tx + 6, ty + th + 11);

      setFill([37, 99, 235]);
      doc.rect(tx + 40, ty + th + 9, 4, 2, 'F');
      doc.text('Points Conceded', tx + 46, ty + th + 11);

      y = ty + th + 18;
    }
    y += 4;

    /* ─── Key Insights ─── */
    sectionHeader('Key Insights');
    opp.keyInsights.forEach(ins => {
      setFill(RED);
      doc.circle(PAD + 2, y + 2, 1, 'F');
      setRGB(LGREY);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(ins, CW - 8);
      doc.text(lines, PAD + 6, y + 3);
      y += lines.length * 4.5 + 1;
    });
    y += 3;

    /* ─── Recommendations ─── */
    sectionHeader('Recommendation for Next Match');
    opp.recommendations.forEach(rec => {
      setFill([37, 99, 235]);
      doc.circle(PAD + 2, y + 2, 1, 'F');
      setRGB(LGREY);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(rec, CW - 8);
      doc.text(lines, PAD + 6, y + 3);
      y += lines.length * 4.5 + 1;
    });

    /* ─── Footer on all pages ─── */
    const totalPages = doc.internal.getNumberOfPages();
    for (let pg = 1; pg <= totalPages; pg++) {
      doc.setPage(pg);
      setFill([15, 15, 15]);
      doc.rect(0, 285, W, 12, 'F');
      setFill(RED);
      doc.rect(0, 285, W, 0.8, 'F');
      setRGB(GREY);
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'normal');
      doc.text('VYAN-X Taekwondo AI — Confidential Scouting Report', PAD, 291);
      doc.text(`Page ${pg} of ${totalPages}`, W - PAD, 291, { align: 'right' });
    }

    /* ─── Save ─── */
    const safeName = opp.name.replace(/\s+/g, '_');
    doc.save(`VYANX_Opponent_Report_${safeName}_${new Date().toISOString().split('T')[0]}.pdf`);
    toast(`Report downloaded: ${safeName}.pdf`, 'success');
  } catch (err) {
    console.error('PDF generation failed:', err);
    toast('PDF generation failed — check console for details', 'error');
  }
};

/* ─── Donut chart (pure SVG) ──────────────────────────────────── */
const Donut = ({ zones }) => {
  const R = 45, cx = 65, cy = 65, stroke = 22;
  const circ = 2 * Math.PI * R;
  let offset = 0;
  const arcs = zones.map(z => {
    const dash = (z.pct / 100) * circ;
    const arc  = { ...z, dash, gap: circ - dash, offset };
    offset += dash;
    return arc;
  });
  const largest = zones.reduce((a, b) => (b.pct > a.pct ? b : a), zones[0]);
  return (
    <div className="attack-zone-wrap">
      <div className="attack-zone-donut">
        <svg width="130" height="130" viewBox="0 0 130 130">
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--bg-elevated)" strokeWidth={stroke} />
          {arcs.map((a, i) => (
            <circle key={i} cx={cx} cy={cy} r={R} fill="none"
              stroke={a.color} strokeWidth={stroke}
              strokeDasharray={`${a.dash} ${a.gap}`}
              strokeDashoffset={-a.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="attack-zone-donut__center">
          <div className="attack-zone-donut__pct">{largest.pct}%</div>
          <div className="attack-zone-donut__zone-label">{largest.zone}</div>
        </div>
      </div>
      <div className="attack-zone-legend">
        {zones.map(z => (
          <div key={z.zone} className="attack-zone-legend__item">
            <span className="attack-zone-legend__dot" style={{ background: z.color }} />
            <span className="attack-zone-legend__name">{z.zone}</span>
            <span className="attack-zone-legend__pct">{z.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ─── Trend tooltip ───────────────────────────────────────────── */
const TrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.875rem', fontSize: 'var(--text-xs)' }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      {payload.map(p => <div key={p.dataKey} style={{ color: p.color, fontWeight: 700 }}>{p.name}: {p.value}</div>)}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════ */
const OpponentOverviewPage = () => {
  const toast   = useToast();
  const fileRef = useRef(null);

  /* ── opponents state ── */
  const [opponents,   setOpponents]  = useState(dummyOpponents);
  const [selectedId,  setSelectedId] = useState(dummyOpponents[0]?.id);
  const opp = opponents.find(o => o.id === selectedId) || opponents[0];

  /* ── filter state ── */
  const [academy,   setAcademy]   = useState('All Academies');
  const [category,  setCategory]  = useState(`Senior ${opp?.weightCategory || '-57kg'}`);
  const [dateRange, setDateRange] = useState('12 May 2026 – 18 May 2026');
  const [trendRange,setTrendRange]= useState('Last 3 Months');

  /* ── all-matches modal ── */
  const [allMatchesOpen, setAllMatchesOpen] = useState(false);

  /* ── upload modal ── */
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading,  setUploading]  = useState(false);
  const [uploadPct,  setUploadPct]  = useState(0);

  /* ── add opponent modal ── */
  const [addOpen, setAddOpen] = useState(false);
  const [newOpp,  setNewOpp]  = useState({
    name: '', academy: '', ageGroup: 'Senior', weightCategory: '-57kg',
    belt: 'Black (1st Dan)', style: 'Aggressive',
  });

  /* ── exporting state ── */
  const [exporting, setExporting] = useState(false);

  /* ── Upload handlers ── */
  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) setUploadFile(f);
  };

  const handleUpload = () => {
    if (!uploadFile) { toast('Please select a video file', 'error'); return; }
    setUploading(true);
    setUploadPct(0);
    const interval = setInterval(() => {
      setUploadPct(p => {
        const next = Math.min(p + Math.floor(Math.random() * 15 + 8), 100);
        if (next >= 100) {
          clearInterval(interval);
          setUploading(false);
          setUploadOpen(false);
          setUploadFile(null);
          toast(`"${uploadFile.name}" uploaded and queued for AI analysis`, 'success');
        }
        return next;
      });
    }, 300);
  };

  const cancelUpload = () => {
    if (!uploading) { setUploadOpen(false); setUploadFile(null); }
  };

  /* ── Export (real PDF) ── */
  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    await generatePDF(opp, toast);
    setExporting(false);
  };

  /* ── Add opponent ── */
  const handleAddOpponent = () => {
    if (!newOpp.name.trim())    { toast('Opponent name is required', 'error');    return; }
    if (!newOpp.academy.trim()) { toast('Academy / Club is required', 'error');   return; }
    const entry = {
      ...opp,
      ...newOpp,
      id:                `OPP-${String(Date.now()).slice(-4)}`,
      matchesObserved:   0,
      lastObserved:      new Date().toISOString().split('T')[0],
      flagStatus:        'None',
      winRate: 0, wins: 0, totalMatches: 0,
      totalPointsScored: 0, avgPointsScored: 0,
      totalPointsConceded: 0, avgPointsConceded: 0,
      strengths: [], weaknesses: [], techniques: [], recentMatches: [],
      performanceTrend: [], attackZones: [], achievements: [],
      keyInsights: [], recommendations: [],
    };
    setOpponents(prev => [...prev, entry]);
    setSelectedId(entry.id);
    setAddOpen(false);
    setNewOpp({ name: '', academy: '', ageGroup: 'Senior', weightCategory: '-57kg', belt: 'Black (1st Dan)', style: 'Aggressive' });
    toast(`Opponent "${entry.name}" added`, 'success');
  };

  const nf = k => ({ value: newOpp[k] || '', onChange: e => setNewOpp(p => ({ ...p, [k]: e.target.value })) });

  if (!opp) return <div style={{ padding: 'var(--space-8)', color: 'var(--text-muted)' }}>No opponent data found.</div>;

  return (
    <div className="opp-page">

      {/* ── Page header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Opponent Analysis</h1>
          <p className="page-subtitle">Analyze opponent performance, patterns and match insights.</p>
        </div>
        <div className="opp-actions">
          <Button variant="secondary" onClick={() => setUploadOpen(true)}>
            <Upload size={14} />Upload Match Video
          </Button>
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus size={14} />Add Opponent
          </Button>
          <Button variant="secondary" loading={exporting} onClick={handleExport}>
            <Download size={14} />{exporting ? 'Generating…' : 'Export Report'}
          </Button>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="opp-filters">
        <div className="opp-filter-group">
          <span className="opp-filter-label">Select Opponent</span>
          <select className="form-select" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
            {opponents.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
        <div className="opp-filter-group">
          <span className="opp-filter-label">Organization / Academy</span>
          <select className="form-select" value={academy} onChange={e => setAcademy(e.target.value)}>
            {['All Academies', opp.academy, 'Dragon Fire TKD', 'Roma TKD Club']
              .filter((v, i, a) => a.indexOf(v) === i)
              .map(a => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div className="opp-filter-group">
          <span className="opp-filter-label">Category</span>
          <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
            {[`Senior ${opp.weightCategory}`, 'U18 -63kg', 'U21 -80kg', 'Senior -73kg']
              .filter((v, i, a) => a.indexOf(v) === i)
              .map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="opp-filter-group">
          <span className="opp-filter-label">Date Range</span>
          <select className="form-select" value={dateRange} onChange={e => setDateRange(e.target.value)}>
            {['12 May 2026 – 18 May 2026', 'Last 30 Days', 'Last 3 Months', 'This Year'].map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* ── Stats strip ── */}
      <div className="opp-stats-strip">
        {[
          { icon: '📊', bg: '#2563EB20', label: 'Matches Analyzed',    value: opp.matchesObserved,     sub: 'Last 3 Months' },
          { icon: '📈', bg: '#16A34A20', label: 'Win Rate',            value: `${opp.winRate}%`,        sub: `${opp.wins} Wins / ${opp.totalMatches} Matches` },
          { icon: '🎯', bg: 'rgba(124,123,42,0.10)', label: 'Total Points Scored', value: opp.totalPointsScored,   sub: `Avg. ${opp.avgPointsScored} / Match` },
          { icon: '🛡️', bg: '#D9770620', label: 'Total Points Conceded',value: opp.totalPointsConceded,sub: `Avg. ${opp.avgPointsConceded} / Match` },
          { icon: '🦵', bg: '#2563EB20', label: 'Dominant Stance',     value: opp.dominantStance,      sub: `${opp.dominantStancePct}% of matches` },
          { icon: '⚡', bg: 'rgba(124,123,42,0.10)', label: 'Fight Style',         value: opp.fightStyle,          sub: 'High Attacking Intent' },
        ].map((s, i) => (
          <div key={i} className="stat-strip-card">
            <div className="stat-strip-card__icon" style={{ background: s.bg }}>{s.icon}</div>
            <div className="stat-strip-card__body">
              <div className="stat-strip-card__value">{s.value}</div>
              <div className="stat-strip-card__label">{s.label}</div>
              <div className="stat-strip-card__sub">{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Analysis grid ── */}
      <div className="opp-analysis-grid">

        {/* Strengths */}
        <Card>
          <CardHeader title={<span style={{ display:'flex', alignItems:'center', gap:6 }}><span style={{ color:'#16A34A' }}>💪</span> Strengths</span>} />
          <div className="bar-list">
            {opp.strengths.map(s => (
              <div key={s.name} className="bar-item">
                <div className="bar-item__header">
                  <span className="bar-item__name">{s.name}</span>
                  <span className="bar-item__pct" style={{ color: strengthColor(s.pct) }}>{s.pct}%</span>
                </div>
                <div className="bar-item__track">
                  <div className="bar-item__fill" style={{ width:`${s.pct}%`, background: strengthColor(s.pct) }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Weaknesses */}
        <Card>
          <CardHeader title={<span style={{ display:'flex', alignItems:'center', gap:6 }}><span style={{ color:'#7C7B2A' }}>⚠️</span> Weaknesses</span>} />
          <div className="bar-list">
            {opp.weaknesses.map(w => (
              <div key={w.name} className="bar-item">
                <div className="bar-item__header">
                  <span className="bar-item__name">{w.name}</span>
                  <span className="bar-item__pct" style={{ color: weaknessColor(w.pct) }}>{w.pct}%</span>
                </div>
                <div className="bar-item__track">
                  <div className="bar-item__fill" style={{ width:`${w.pct}%`, background: weaknessColor(w.pct) }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Attack Zone */}
        <Card>
          <CardHeader title={<span style={{ display:'flex', alignItems:'center', gap:6 }}><Crosshair size={15} style={{ color:'#7C7B2A' }} /> Attack Zone Distribution</span>} />
          <Donut zones={opp.attackZones} />
        </Card>

        {/* Techniques */}
        <Card>
          <CardHeader title={<span style={{ display:'flex', alignItems:'center', gap:6 }}><Target size={15} style={{ color:'#7C7B2A' }} /> Preferred Techniques</span>} />
          <table className="techniques-table">
            <thead>
              <tr>
                <th style={{ textAlign:'left' }}>Technique</th>
                <th style={{ textAlign:'right' }}>Usage</th>
                <th style={{ textAlign:'right' }}>Success Rate</th>
              </tr>
            </thead>
            <tbody>
              {opp.techniques.map(t => (
                <tr key={t.name}>
                  <td><div className="technique-name"><span className="technique-cross">✕</span>{t.name}</div></td>
                  <td style={{ textAlign:'right', color:'var(--text-secondary)', fontWeight:600 }}>{t.usage}%</td>
                  <td style={{ textAlign:'right', fontWeight:700, color: successColor(t.successRate) }}>{t.successRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {/* ── Bottom grid ── */}
      <div className="opp-bottom-grid">

        {/* Recent Matches */}
        <Card>
          <CardHeader
            title="Recent Matches"
            action={
              <button
                style={{ fontSize:'var(--text-xs)', color:'var(--red-primary)', fontWeight:700, background:'none', border:'none', cursor:'pointer' }}
                onClick={() => setAllMatchesOpen(true)}
              >
                View All
              </button>
            }
          />
          <table className="matches-table">
            <thead>
              <tr><th>Date</th><th>Opponent</th><th>Result</th><th>Score</th><th>Tournament</th></tr>
            </thead>
            <tbody>
              {opp.recentMatches.map((m, i) => (
                <tr key={i}>
                  <td><span className="match-date">{m.date}</span></td>
                  <td><span className="match-opponent">{m.opponent}</span></td>
                  <td><span className={m.result === 'Win' ? 'match-result--win' : 'match-result--loss'}>{m.result}</span></td>
                  <td><span className="match-score">{m.score}</span></td>
                  <td><span className="match-tournament">{m.tournament}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Athlete Profile */}
        <Card>
          <div className="athlete-profile">
            <div className="athlete-profile__header">
              <div className="athlete-profile__avatar">
                {opp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div className="athlete-profile__name">
                  {opp.name}
                  <span className="athlete-profile__tag">{opp.dominantStance}</span>
                </div>
                <div className="athlete-profile__sub">{opp.academy}</div>
                <div className="athlete-profile__sub">{opp.ageGroup} · {opp.weightCategory}</div>
              </div>
            </div>
            <div className="athlete-profile__stats">
              {[
                ['AGE',         opp.age ? `${opp.age} Years` : '22 Years'],
                ['HEIGHT',      opp.height || '168 cm'],
                ['RANK / BELT', opp.belt],
                ['EXPERIENCE',  opp.experience || '5+ Years'],
              ].map(([k, v]) => (
                <div key={k} className="athlete-profile__stat-item">
                  <div className="athlete-profile__stat-label">{k}</div>
                  <div className="athlete-profile__stat-val">{v}</div>
                </div>
              ))}
            </div>
            {opp.achievements?.length > 0 && (
              <div>
                <div style={{ fontSize:'var(--text-xs)', fontWeight:700, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'var(--space-2)' }}>
                  Major Achievements
                </div>
                <div className="athlete-profile__achievements">
                  {opp.achievements.map((a, i) => (
                    <div key={i} className="achievement-item">
                      <div className={`achievement-medal achievement-medal--${a.medal}`}>
                        {a.medal === 'gold' ? '🥇' : a.medal === 'silver' ? '🥈' : '🥉'}
                      </div>
                      {a.title}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Performance Trend */}
        <Card>
          <div className="perf-trend-header">
            <div style={{ fontSize:'var(--text-sm)', fontWeight:700, color:'var(--text-primary)' }}>Performance Trend</div>
            <select
              className="form-select"
              style={{ width:'auto', fontSize:'var(--text-xs)', padding:'0.25rem 1.75rem 0.25rem 0.5rem' }}
              value={trendRange}
              onChange={e => setTrendRange(e.target.value)}
            >
              {['Last 3 Months','Last 6 Months','This Year'].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="perf-trend-legend">
            <div className="perf-trend-legend__item"><div className="perf-trend-legend__dot" style={{ background:'#7C7B2A' }} />Points Scored</div>
            <div className="perf-trend-legend__item"><div className="perf-trend-legend__dot" style={{ background:'#2563EB' }} />Points Conceded</div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={opp.performanceTrend} margin={{ top:5, right:5, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="scored"   x1="0" y1="0" x2="0" y2="1"><stop offset="5%"  stopColor="#7C7B2A" stopOpacity={0.25}/><stop offset="95%" stopColor="#7C7B2A" stopOpacity={0}/></linearGradient>
                <linearGradient id="conceded" x1="0" y1="0" x2="0" y2="1"><stop offset="5%"  stopColor="#2563EB" stopOpacity={0.20}/><stop offset="95%" stopColor="#2563EB" stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="month"    tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TrendTooltip />} />
              <Area type="monotone" dataKey="scored"   name="Scored"   stroke="#7C7B2A" strokeWidth={2} fill="url(#scored)"   dot={{ fill:'#7C7B2A', r:4 }} label={{ position:'top',    fill:'#7C7B2A', fontSize:9, fontWeight:700 }} />
              <Area type="monotone" dataKey="conceded" name="Conceded" stroke="#2563EB" strokeWidth={2} fill="url(#conceded)" dot={{ fill:'#2563EB', r:4 }} label={{ position:'bottom', fill:'#2563EB', fontSize:9, fontWeight:700 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── Insights + Recommendations ── */}
      <div className="opp-insights-grid">
        <Card redBorder>
          <CardHeader title={<span style={{ display:'flex', alignItems:'center', gap:6 }}><span style={{ color:'#7C7B2A' }}>⚠️</span> Key Insights</span>} />
          <div className="insight-list">
            {opp.keyInsights.map((ins, i) => (
              <div key={i} className="insight-item">
                <span className="insight-dot" style={{ background:'#7C7B2A' }} />{ins}
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title={<span style={{ display:'flex', alignItems:'center', gap:6 }}><Target size={14} style={{ color:'#7C7B2A' }} /> Recommendation for Next Match</span>} />
          <div className="insight-list">
            {opp.recommendations.map((rec, i) => (
              <div key={i} className="insight-item">
                <span className="insight-dot" style={{ background:'#2563EB' }} />{rec}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ══ MODAL: All Matches ══ */}
      <Modal isOpen={allMatchesOpen} onClose={() => setAllMatchesOpen(false)} title={`All Matches — ${opp.name}`} size="lg"
        footer={<Button variant="secondary" onClick={() => setAllMatchesOpen(false)}>Close</Button>}>
        <table className="matches-table" style={{ width:'100%' }}>
          <thead>
            <tr><th>Date</th><th>Opponent</th><th>Result</th><th>Score</th><th>Tournament</th></tr>
          </thead>
          <tbody>
            {opp.recentMatches.map((m, i) => (
              <tr key={i}>
                <td><span className="match-date">{m.date}</span></td>
                <td><span className="match-opponent">{m.opponent}</span></td>
                <td><span className={m.result === 'Win' ? 'match-result--win' : 'match-result--loss'}>{m.result}</span></td>
                <td><span className="match-score">{m.score}</span></td>
                <td><span className="match-tournament">{m.tournament}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>

      {/* ══ MODAL: Upload Match Video ══ */}
      <Modal isOpen={uploadOpen} onClose={cancelUpload} title="Upload Match Video" size="md"
        footer={
          <>
            <Button variant="secondary" disabled={uploading} onClick={cancelUpload}>Cancel</Button>
            <Button variant="primary" loading={uploading} onClick={handleUpload}>
              <Upload size={13} />{uploading ? `Uploading ${uploadPct}%…` : 'Upload & Analyse'}
            </Button>
          </>
        }
      >
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
          <div
            className={`upload-drop-zone ${uploadFile ? 'upload-drop-zone--active' : ''}`}
            onClick={() => !uploading && fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept="video/*" style={{ display:'none' }} onChange={handleFileChange} />
            <Video size={32} style={{ color: uploadFile ? 'var(--red-primary)' : 'var(--text-muted)', margin:'0 auto var(--space-3)' }} />
            {uploadFile
              ? <><div style={{ fontWeight:700, color:'var(--text-primary)' }}>{uploadFile.name}</div>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)', marginTop:4 }}>{(uploadFile.size/1024/1024).toFixed(1)} MB</div></>
              : <><div style={{ fontWeight:600, color:'var(--text-secondary)' }}>Click to select a match video</div>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)', marginTop:4 }}>MP4, MOV, AVI up to 500 MB</div></>}
          </div>
          {uploading && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:'var(--text-xs)', color:'var(--text-secondary)' }}>Uploading…</span>
                <span style={{ fontSize:'var(--text-xs)', fontWeight:700, color:'var(--red-primary)' }}>{uploadPct}%</span>
              </div>
              <div style={{ height:6, background:'var(--bg-elevated)', borderRadius:'var(--radius-full)', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${uploadPct}%`, background:'var(--red-primary)', borderRadius:'var(--radius-full)', transition:'width 0.3s ease' }} />
              </div>
            </div>
          )}
          <div style={{ padding:'var(--space-3)', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-primary)', fontSize:'var(--text-sm)', color:'var(--text-secondary)' }}>
            Analysing video for: <strong style={{ color:'var(--text-primary)' }}>{opp.name}</strong>
          </div>
        </div>
      </Modal>

      {/* ══ MODAL: Add Opponent ══ */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Opponent" size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddOpponent}><Plus size={13} />Add Opponent</Button>
          </>
        }
      >
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
          <FormRow>
            <InputField label="Full Name"      name="name"    required placeholder="Opponent's full name"  {...nf('name')} />
            <InputField label="Academy / Club" name="academy" required placeholder="Academy or club name"   {...nf('academy')} />
          </FormRow>
          <FormRow>
            <SelectField label="Age Group"       name="ageGroup" options={['U15','U18','U21','Senior']}
              value={newOpp.ageGroup}       onChange={e => setNewOpp(p => ({ ...p, ageGroup: e.target.value }))} />
            <SelectField label="Weight Category" name="weight"   options={['-46kg','-49kg','-53kg','-57kg','-62kg','-67kg','-73kg','-80kg','+80kg']}
              value={newOpp.weightCategory} onChange={e => setNewOpp(p => ({ ...p, weightCategory: e.target.value }))} />
          </FormRow>
          <FormRow>
            <SelectField label="Belt / Rank"    name="belt"  options={['White','Yellow','Green','Blue','Red','Black (1st Dan)','Black (2nd Dan)','Black (3rd Dan)']}
              value={newOpp.belt}  onChange={e => setNewOpp(p => ({ ...p, belt: e.target.value }))} />
            <SelectField label="Fighting Style" name="style" options={['Aggressive','Technical','Counter-attack','Power','Flexible','Defensive']}
              value={newOpp.style} onChange={e => setNewOpp(p => ({ ...p, style: e.target.value }))} />
          </FormRow>
        </div>
      </Modal>
    </div>
  );
};

export default OpponentOverviewPage;
