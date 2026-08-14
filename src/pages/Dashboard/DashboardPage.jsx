import { useNavigate } from 'react-router-dom';
import { Users, CreditCard, DollarSign, AlertTriangle, GitBranch, UserCog, Cpu, Activity, Wifi } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { StatCard, Card, CardHeader } from '../../components/common/Card/Card';
import StatusBadge from '../../components/common/StatusBadge/StatusBadge';
import { dashboardStats, monthlyRevenue, enrollmentTrend, lifecycleSummary } from '../../data/dummyAnalytics';
import { dummyAthletes } from '../../data/dummyAthletes';
import { dummyInvoices } from '../../data/dummyInvoices';
import { dummyClasses } from '../../data/dummySchedule';
import { dummyDevices } from '../../data/dummyDevices';
import { formatCurrency, formatDate, getInitials } from '../../utils/formatters';
import './DashboardPage.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', padding: '0.625rem 0.875rem' }}>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginBottom: 4 }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color, fontSize: 'var(--text-sm)', fontWeight: 600 }}>
          {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? formatCurrency(p.value) : p.value} {p.name}
        </p>
      ))}
    </div>
  );
};

const LIFECYCLE_COLORS = { Trial: 'trial', Active: 'active', 'At-Risk': 'at-risk', Lapsed: 'lapsed', Alumni: 'alumni' };
const TOTAL_ATHLETES = lifecycleSummary.reduce((s, i) => s + i.count, 0);

const recentEnrollments = dummyAthletes.slice(0, 5);
const recentInvoices    = dummyInvoices.filter(i => ['Overdue', 'Failed'].includes(i.status)).slice(0, 4);
const upcomingClasses   = dummyClasses.slice(0, 5);
const deviceAlerts      = dummyDevices.filter(d => d.battery < 15 || d.syncStatus === 'Error' || d.syncStatus === 'Offline').slice(0, 5);

const DashboardPage = () => {
  const navigate = useNavigate();

  return (
    <div className="dashboard">
      {/* ── Stat cards — all clickable ── */}
      <div className="dashboard__stats">
        <div onClick={() => navigate('/admin/enrollment/athletes')} style={{ cursor: 'pointer' }}>
          <StatCard label="Total Athletes" value={dashboardStats.totalAthletes} icon={<Users size={18} />} iconColor="red" delta="+8 this month" deltaDir="up" accentBar />
        </div>
        <div onClick={() => navigate('/admin/enrollment/athletes')} style={{ cursor: 'pointer' }}>
          <StatCard label="Active Memberships" value={dashboardStats.activeMemberships} icon={<CreditCard size={18} />} iconColor="green" delta="+5 this month" deltaDir="up" />
        </div>
        <div onClick={() => navigate('/admin/analytics/revenue')} style={{ cursor: 'pointer' }}>
          <StatCard label="Monthly Revenue" value={formatCurrency(dashboardStats.monthlyRevenue)} icon={<DollarSign size={18} />} iconColor="green" delta="+6.4%" deltaDir="up" />
        </div>
        <div onClick={() => navigate('/admin/billing/invoices')} style={{ cursor: 'pointer' }}>
          <StatCard label="Overdue Payments" value={dashboardStats.overduePayments} icon={<AlertTriangle size={18} />} iconColor="amber" alert accentBar />
        </div>
        <div onClick={() => navigate('/admin/academy/branches')} style={{ cursor: 'pointer' }}>
          <StatCard label="Active Branches" value={dashboardStats.activeBranches} icon={<GitBranch size={18} />} iconColor="blue" />
        </div>
        <div onClick={() => navigate('/admin/staff/coaches')} style={{ cursor: 'pointer' }}>
          <StatCard label="Active Coaches" value={dashboardStats.activeCoaches} icon={<UserCog size={18} />} iconColor="gray" />
        </div>
        <div onClick={() => navigate('/admin/inventory/devices')} style={{ cursor: 'pointer' }}>
          <StatCard label="Devices Assigned" value={`${dashboardStats.deviceInventory.assigned}/${dashboardStats.deviceInventory.total}`} icon={<Cpu size={18} />} iconColor="blue" />
        </div>
        <div onClick={() => navigate('/admin/enrollment/lifecycle')} style={{ cursor: 'pointer' }}>
          <StatCard label="At-Risk Athletes" value={dashboardStats.atRiskAthletes} icon={<Activity size={18} />} iconColor="amber" alert />
        </div>
      </div>

      {/* ── Charts row ── */}
      <div className="dashboard__charts">
        <Card style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/analytics/revenue')}>
          <CardHeader title="Revenue Overview" subtitle="Click to view full revenue dashboard" />
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyRevenue} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E10600" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#E10600" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#E10600" strokeWidth={2} fill="url(#revGrad)" />
              <Area type="monotone" dataKey="target" name="Target" stroke="var(--border-highlight)" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/enrollment/lifecycle')}>
          <CardHeader title="Athlete Lifecycle" subtitle="Click to view lifecycle board" />
          <div className="lifecycle-bars" style={{ marginTop: 'var(--space-2)' }}>
            {lifecycleSummary.map(({ stage, count }) => (
              <div key={stage} className="lifecycle-bar">
                <div className="lifecycle-bar__header">
                  <span className="lifecycle-bar__label">{stage}</span>
                  <span className="lifecycle-bar__count">{count}</span>
                </div>
                <div className="lifecycle-bar__track">
                  <div className={`lifecycle-bar__fill lifecycle-bar__fill--${LIFECYCLE_COLORS[stage]}`} style={{ width: `${(count / TOTAL_ATHLETES) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Bottom row ── */}
      <div className="dashboard__bottom">
        <Card style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/analytics/growth')}>
          <CardHeader title="Enrollment Trend" subtitle="Click to view growth report" />
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={enrollmentTrend} margin={{ top: 5, right: 5, left: 0, bottom: 0 }} barSize={10}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="new"    name="New"    fill="#E10600"            radius={[3, 3, 0, 0]} />
              <Bar dataKey="lapsed" name="Lapsed" fill="var(--bg-elevated)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Recent Enrollments" action={<button onClick={() => navigate('/admin/enrollment/athletes')} style={{ fontSize: 'var(--text-xs)', color: 'var(--red-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>View all →</button>} />
          {recentEnrollments.map(a => (
            <div key={a.id} className="recent-item" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/enrollment/athletes')} title="View Athlete Directory">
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

        <Card>
          <CardHeader title="Upcoming Classes" action={<button onClick={() => navigate('/admin/scheduling/timetable')} style={{ fontSize: 'var(--text-xs)', color: 'var(--red-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>View timetable →</button>} />
          {upcomingClasses.map(c => (
            <div key={c.id} className="class-item" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/scheduling/timetable')} title="View Timetable">
              <div className="class-item__dot" />
              <div className="class-item__body">
                <div className="class-item__name">{c.name}</div>
                <div className="class-item__meta">{c.coach} · {c.branch}</div>
              </div>
              <div className="class-item__time">{c.day}<br />{c.startTime}</div>
            </div>
          ))}
        </Card>
      </div>

      {/* ── Alerts ── */}
      <div className="dashboard__alerts">
        <Card>
          <CardHeader title="Overdue & Failed Payments" action={<button onClick={() => navigate('/admin/billing/invoices')} style={{ fontSize: 'var(--text-xs)', color: 'var(--red-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>View all →</button>} />
          {recentInvoices.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>All clear.</p>
            : recentInvoices.map(inv => (
              <div key={inv.id} className="alert-item" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/billing/invoices')} title="View Invoices">
                <div className="alert-item__icon alert-item__icon--red"><AlertTriangle size={14} /></div>
                <div style={{ flex: 1 }}>
                  <div className="alert-item__text">{inv.athlete}</div>
                  <div className="alert-item__sub">{inv.id} · {formatCurrency(inv.amount)} · Due {formatDate(inv.dueDate)}</div>
                </div>
                <StatusBadge status={inv.status} size="sm" />
              </div>
            ))}
        </Card>

        <Card>
          <CardHeader title="Device Alerts" action={<button onClick={() => navigate('/admin/inventory/devices')} style={{ fontSize: 'var(--text-xs)', color: 'var(--red-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>View all →</button>} />
          {deviceAlerts.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>All devices healthy.</p>
            : deviceAlerts.map(d => (
              <div key={d.id} className="alert-item" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/inventory/devices')} title="View Device Inventory">
                <div className={`alert-item__icon ${d.battery < 15 ? 'alert-item__icon--red' : 'alert-item__icon--amber'}`}>
                  <Wifi size={14} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="alert-item__text">{d.bandId}</div>
                  <div className="alert-item__sub">{d.athlete !== 'Unassigned' ? d.athlete : 'Unassigned'} · Battery {d.battery}%</div>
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
