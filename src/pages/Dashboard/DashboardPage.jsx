import { useNavigate } from 'react-router-dom';
import {
  Users, CreditCard, DollarSign, AlertTriangle,
  GitBranch, UserCog, Cpu, Activity, Wifi,
  TrendingUp, ArrowRight, Zap, Shield
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, ComposedChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { StatCard, Card, CardHeader } from '../../components/common/Card/Card';
import StatusBadge from '../../components/common/StatusBadge/StatusBadge';
import PageHero from '../../components/common/PageHero/PageHero';
import {
  TkdKickIcon, TkdBeltIcon, TkdSparringIcon, TkdAthleteIcon, TkdOctagonIcon
} from '../../components/common/TkdIcons/TkdIcons';
import {
  dashboardStats, monthlyRevenue, enrollmentTrend, lifecycleSummary
} from '../../data/dummyAnalytics';
import { dummyAthletes }  from '../../data/dummyAthletes';
import { dummyInvoices }  from '../../data/dummyInvoices';
import { dummyClasses }   from '../../data/dummySchedule';
import { dummyDevices }   from '../../data/dummyDevices';
import { formatCurrency, formatDate, getInitials } from '../../utils/formatters';
import './DashboardPage.css';

/* ─── Brand palette constants (Recharts can't read CSS vars) ─── */
const OLIVE        = '#7C7B2A';
const OLIVE_LIGHT  = '#A0A030';
const OLIVE_FADE   = 'rgba(124,123,42,0.14)';
const SUCCESS      = '#16A34A';
const SUCCESS_FADE = 'rgba(22,163,74,0.12)';
const WARNING      = '#D97706';
const WARNING_FADE = 'rgba(217,119,6,0.12)';
const INFO         = '#2563EB';
const BORDER       = '#E0DFCE';
const TEXT_MUTED   = '#9A9A70';

/* ─── Recharts shared tooltip ─── */
const Tooltip_ = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#fff', border: `1px solid ${BORDER}`,
      borderRadius: 10, padding: '10px 14px', boxShadow: '0 4px 16px rgba(0,0,0,0.10)'
    }}>
      <p style={{ color: TEXT_MUTED, fontSize: 11, marginBottom: 5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color, fontSize: 13, fontWeight: 700, margin: '2px 0' }}>
          {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue')
            ? formatCurrency(p.value) : p.value}
          <span style={{ fontWeight: 400, marginLeft: 4, fontSize: 11, color: TEXT_MUTED }}>{p.name}</span>
        </p>
      ))}
    </div>
  );
};

/* ─── Derived data ─── */
const LIFECYCLE_COLORS = { Trial:'trial', Active:'active', 'At-Risk':'at-risk', Lapsed:'lapsed', Alumni:'alumni' };
const TOTAL_ATHLETES   = lifecycleSummary.reduce((s, i) => s + i.count, 0);

const recentEnrollments = dummyAthletes.slice(0, 5);
const recentInvoices    = dummyInvoices.filter(i => ['Overdue','Failed'].includes(i.status)).slice(0, 4);
const upcomingClasses   = dummyClasses.slice(0, 5);
const deviceAlerts      = dummyDevices.filter(d => d.battery < 15 || d.syncStatus === 'Error' || d.syncStatus === 'Offline').slice(0, 5);

/* ─── Quick-action tiles with TKD icons ─── */
const QUICK_TILES = [
  { label: 'New Enrollment',  value: 'Enroll',   TkdIcon: TkdAthleteIcon, iconColor: OLIVE,   iconBg: OLIVE_FADE,            route: '/admin/enrollment/new' },
  { label: 'Class Timetable', value: 'Schedule', TkdIcon: TkdSparringIcon, iconColor: INFO,   iconBg: 'rgba(37,99,235,0.10)', route: '/admin/scheduling/timetable' },
  { label: 'Fitness Test',    value: 'Assess',   TkdIcon: TkdKickIcon,    iconColor: SUCCESS, iconBg: SUCCESS_FADE,           route: '/admin/assessment/fitness' },
  { label: 'Analytics',       value: 'Reports',  TkdIcon: TkdOctagonIcon, iconColor: WARNING, iconBg: WARNING_FADE,           route: '/admin/analytics/revenue' },
];

/* ════════════════════════════════════════════════════════════════ */
const DashboardPage = () => {
  const navigate = useNavigate();

  return (
    <div className="dashboard">

      {/* ── Hero banner ── */}
      <PageHero
        title="Dashboard"
        subtitle="Welcome back. Here's what's happening across your academy today."
        badge="Live"
        badgeDot
        icon={<TkdOctagonIcon size={26} color="#A0A030" />}
        stats={[
          { label: 'Total Athletes',    value: dashboardStats.totalAthletes },
          { label: 'Monthly Revenue',   value: formatCurrency(dashboardStats.monthlyRevenue) },
          { label: 'Active Branches',   value: dashboardStats.activeBranches },
          { label: 'Devices Online',    value: `${dashboardStats.deviceInventory.assigned}/${dashboardStats.deviceInventory.total}` },
        ]}
      />

      {/* ── Quick-action tiles ── */}
      <div className="dashboard__quick-tiles">
        {QUICK_TILES.map(t => (
          <div key={t.label} className="quick-tile" onClick={() => navigate(t.route)} role="button" tabIndex={0}>
            <div className="quick-tile__icon" style={{ background: t.iconBg }}>
              <t.TkdIcon size={22} color={t.iconColor} />
            </div>
            <div>
              <div className="quick-tile__value">{t.value}</div>
              <div className="quick-tile__label">{t.label}</div>
            </div>
            <ArrowRight size={14} style={{ marginLeft: 'auto', color: TEXT_MUTED, opacity: 0.6 }} />
          </div>
        ))}
      </div>

      {/* ── Stat cards ── */}
      <div className="dashboard__stats">
        <div onClick={() => navigate('/admin/enrollment/athletes')} style={{ cursor: 'pointer' }}>
          <StatCard label="Total Athletes"     value={dashboardStats.totalAthletes}
            icon={<Users size={18}/>}          iconColor="red"   delta="+8 this month" deltaDir="up" accentBar />
        </div>
        <div onClick={() => navigate('/admin/enrollment/athletes')} style={{ cursor: 'pointer' }}>
          <StatCard label="Active Memberships" value={dashboardStats.activeMemberships}
            icon={<CreditCard size={18}/>}     iconColor="green" delta="+5 this month" deltaDir="up" />
        </div>
        <div onClick={() => navigate('/admin/analytics/revenue')} style={{ cursor: 'pointer' }}>
          <StatCard label="Monthly Revenue"    value={formatCurrency(dashboardStats.monthlyRevenue)}
            icon={<DollarSign size={18}/>}     iconColor="green" delta="+6.4%" deltaDir="up" />
        </div>
        <div onClick={() => navigate('/admin/billing/invoices')} style={{ cursor: 'pointer' }}>
          <StatCard label="Overdue Payments"   value={dashboardStats.overduePayments}
            icon={<AlertTriangle size={18}/>}  iconColor="amber" alert accentBar />
        </div>
        <div onClick={() => navigate('/admin/academy/branches')} style={{ cursor: 'pointer' }}>
          <StatCard label="Active Branches"    value={dashboardStats.activeBranches}
            icon={<GitBranch size={18}/>}      iconColor="blue" />
        </div>
        <div onClick={() => navigate('/admin/staff/coaches')} style={{ cursor: 'pointer' }}>
          <StatCard label="Active Coaches"     value={dashboardStats.activeCoaches}
            icon={<UserCog size={18}/>}        iconColor="gray" />
        </div>
        <div onClick={() => navigate('/admin/inventory/devices')} style={{ cursor: 'pointer' }}>
          <StatCard label="Devices Assigned"   value={`${dashboardStats.deviceInventory.assigned}/${dashboardStats.deviceInventory.total}`}
            icon={<Cpu size={18}/>}            iconColor="blue" />
        </div>
        <div onClick={() => navigate('/admin/enrollment/lifecycle')} style={{ cursor: 'pointer' }}>
          <StatCard label="At-Risk Athletes"   value={dashboardStats.atRiskAthletes}
            icon={<Activity size={18}/>}       iconColor="amber" alert />
        </div>
      </div>

      {/* ── Charts row ── */}
      <div className="dashboard__charts">

        {/* Revenue — ComposedChart: area + line for MoM comparison */}
        <Card style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/analytics/revenue')}>
          <CardHeader
            title="Revenue Overview"
            subtitle="Monthly revenue vs target — click to view full dashboard"
            action={<span style={{ fontSize: 11, fontWeight: 700, color: OLIVE, display:'flex', alignItems:'center', gap:3 }}>View all <ArrowRight size={11}/></span>}
          />
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={monthlyRevenue} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor={OLIVE}       stopOpacity={0.32} />
                  <stop offset="100%" stopColor={OLIVE}       stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: TEXT_MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: TEXT_MUTED, fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<Tooltip_ />} />
              <Area type="monotone" dataKey="revenue" name="Revenue"
                stroke={OLIVE} strokeWidth={2.5} fill="url(#revGrad)" />
              <Line type="monotone" dataKey="target" name="Target"
                stroke={BORDER} strokeWidth={2} strokeDasharray="5 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <div className="chart-legend__item"><div className="chart-legend__dot" style={{ background: OLIVE }}/> Revenue</div>
            <div className="chart-legend__item"><div className="chart-legend__dot" style={{ background: BORDER, border: `1px dashed #C8C7A8` }}/> Target</div>
          </div>
        </Card>

        {/* Lifecycle — premium bars */}
        <Card style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/enrollment/lifecycle')}>
          <CardHeader
            title="Athlete Lifecycle"
            subtitle="Current stage distribution"
            action={<span style={{ fontSize: 11, fontWeight: 700, color: OLIVE, display:'flex', alignItems:'center', gap:3 }}>Board <ArrowRight size={11}/></span>}
          />
          <div className="lifecycle-bars" style={{ marginTop: 'var(--space-3)' }}>
            {lifecycleSummary.map(({ stage, count }) => {
              const pct = Math.round((count / TOTAL_ATHLETES) * 100);
              return (
                <div key={stage} className="lifecycle-bar">
                  <div className="lifecycle-bar__header">
                    <span className="lifecycle-bar__label">{stage}</span>
                    <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <span style={{ fontSize: 10, color: TEXT_MUTED }}>{pct}%</span>
                      <span className="lifecycle-bar__count">{count}</span>
                    </span>
                  </div>
                  <div className="lifecycle-bar__track">
                    <div className={`lifecycle-bar__fill lifecycle-bar__fill--${LIFECYCLE_COLORS[stage]}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          {/* Mini donut preview legend */}
          <div style={{ display:'flex', flexWrap:'wrap', gap: '8px 16px', marginTop: 16, paddingTop: 12, borderTop: `1px solid ${BORDER}` }}>
            {lifecycleSummary.map(s => (
              <div key={s.stage} style={{ display:'flex', alignItems:'center', gap:5 }}>
                <div className={`lifecycle-bar__fill lifecycle-bar__fill--${LIFECYCLE_COLORS[s.stage]}`}
                  style={{ width: 10, height: 10, borderRadius: '50%', flexShrink:0 }} />
                <span style={{ fontSize: 11, color: TEXT_MUTED }}>{s.stage}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Bottom row ── */}
      <div className="dashboard__bottom">

        {/* Enrollment trend — grouped bars */}
        <Card style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/analytics/growth')}>
          <CardHeader title="Enrollment Trend" subtitle="New vs lapsed per month" />
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={enrollmentTrend} margin={{ top: 5, right: 5, left: 0, bottom: 0 }} barGap={3} barSize={9}>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: TEXT_MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: TEXT_MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tooltip_ />} />
              <ReferenceLine y={0} stroke={BORDER} />
              <Bar dataKey="new"    name="New"    fill={OLIVE}       radius={[4,4,0,0]} />
              <Bar dataKey="lapsed" name="Lapsed" fill={WARNING}     radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            <div className="chart-legend__item"><div className="chart-legend__dot" style={{ background: OLIVE }}/> New</div>
            <div className="chart-legend__item"><div className="chart-legend__dot" style={{ background: WARNING }}/> Lapsed</div>
          </div>
        </Card>

        {/* Recent Enrollments */}
        <Card>
          <CardHeader
            title="Recent Enrollments"
            action={<button className="dash-link-btn" onClick={() => navigate('/admin/enrollment/athletes')}>View all <ArrowRight size={11}/></button>}
          />
          {recentEnrollments.map(a => (
            <div key={a.id} className="recent-item"
              onClick={() => navigate('/admin/enrollment/athletes')} style={{ cursor:'pointer' }}>
              <div className="recent-item__avatar">{getInitials(a.name)}</div>
              <div className="recent-item__body">
                <div className="recent-item__name">{a.name}</div>
                <div className="recent-item__sub">{a.branch} · {a.belt}</div>
              </div>
              <div className="recent-item__right">
                <StatusBadge status={a.lifecycle} size="sm" />
              </div>
            </div>
          ))}
        </Card>

        {/* Upcoming Classes */}
        <Card>
          <CardHeader
            title="Upcoming Classes"
            action={<button className="dash-link-btn" onClick={() => navigate('/admin/scheduling/timetable')}>Timetable <ArrowRight size={11}/></button>}
          />
          {upcomingClasses.map(c => (
            <div key={c.id} className="class-item"
              onClick={() => navigate('/admin/scheduling/timetable')} style={{ cursor:'pointer' }}>
              <div className="class-item__dot" />
              <div className="class-item__body">
                <div className="class-item__name">{c.name}</div>
                <div className="class-item__meta">{c.coach} · {c.branch}</div>
              </div>
              <div className="class-item__time">{c.day.slice(0,3)}<br />{c.startTime}</div>
            </div>
          ))}
        </Card>
      </div>

      {/* ── Alerts ── */}
      <div className="dashboard__alerts">

        {/* Overdue Payments */}
        <Card highlight={recentInvoices.length > 0}>
          <CardHeader
            title="Overdue & Failed Payments"
            action={<button className="dash-link-btn" onClick={() => navigate('/admin/billing/invoices')}>View all <ArrowRight size={11}/></button>}
          />
          {recentInvoices.length === 0
            ? <div className="callout callout--success" style={{ marginTop: 8 }}>
                <Shield size={15} style={{ flexShrink:0 }} />
                <span>All payments are current. No overdue invoices.</span>
              </div>
            : recentInvoices.map(inv => (
              <div key={inv.id} className="alert-item"
                onClick={() => navigate('/admin/billing/invoices')} style={{ cursor:'pointer' }}>
                <div className="alert-item__icon alert-item__icon--red">
                  <AlertTriangle size={14} />
                </div>
                <div style={{ flex:1 }}>
                  <div className="alert-item__text">{inv.athlete}</div>
                  <div className="alert-item__sub">{inv.id} · {formatCurrency(inv.amount)} · Due {formatDate(inv.dueDate)}</div>
                </div>
                <StatusBadge status={inv.status} size="sm" />
              </div>
            ))}
        </Card>

        {/* Device Alerts */}
        <Card>
          <CardHeader
            title="Device Alerts"
            action={<button className="dash-link-btn" onClick={() => navigate('/admin/inventory/devices')}>View all <ArrowRight size={11}/></button>}
          />
          {deviceAlerts.length === 0
            ? <div className="callout callout--success" style={{ marginTop: 8 }}>
                <Zap size={15} style={{ flexShrink:0 }} />
                <span>All wearable devices are synced and healthy.</span>
              </div>
            : deviceAlerts.map(d => (
              <div key={d.id} className="alert-item"
                onClick={() => navigate('/admin/inventory/devices')} style={{ cursor:'pointer' }}>
                <div className={`alert-item__icon ${d.battery < 15 ? 'alert-item__icon--red' : 'alert-item__icon--amber'}`}>
                  <Wifi size={14} />
                </div>
                <div style={{ flex:1 }}>
                  <div className="alert-item__text">{d.bandId}</div>
                  <div className="alert-item__sub">
                    {d.athlete !== 'Unassigned' ? d.athlete : 'Unassigned'} · Battery {d.battery}%
                  </div>
                </div>
                <StatusBadge status={d.syncStatus} size="sm" />
              </div>
            ))}
        </Card>
      </div>

    </div>
  );
};

export default DashboardPage;
