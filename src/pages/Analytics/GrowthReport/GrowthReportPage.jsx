import { useState, useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { enrollmentTrend, lifecycleSummary } from '../../../data/dummyAnalytics';
import { Users, TrendingUp, TrendingDown, Repeat } from 'lucide-react';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', padding: '0.625rem 0.875rem' }}>
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', marginBottom: 4 }}>{label}</p>
      {payload.map(p => <p key={p.dataKey} style={{ color: p.color, fontWeight: 600, fontSize: 'var(--text-sm)' }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

const DATE_RANGES = [
  { label: 'Last 3 Months', months: 3 },
  { label: 'Last 6 Months', months: 6 },
  { label: 'This Year',     months: 8 },
];

const GrowthReportPage = () => {
  const [range, setRange] = useState('This Year');

  // Filter chart data based on selected range
  const chartData = useMemo(() => {
    const selected = DATE_RANGES.find(r => r.label === range);
    if (!selected) return enrollmentTrend;
    return enrollmentTrend.slice(-selected.months);
  }, [range]);

  const netGrowth   = chartData.reduce((s, m) => s + m.net, 0);
  const totalNew    = chartData.reduce((s, m) => s + m.new, 0);
  const totalLapsed = chartData.reduce((s, m) => s + m.lapsed, 0);

  const activeCount = lifecycleSummary.find(l => l.stage === 'Active')?.count || 0;
  const trialCount  = lifecycleSummary.find(l => l.stage === 'Trial')?.count || 0;
  const convRate    = Math.round((activeCount / ((trialCount + activeCount) || 1)) * 100);

  return (
    <div style={{ animation: 'fadeIn 0.2s ease forwards', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', width: '100%' }}>
      <div className="page-header">
        <div><h1 className="page-title">Growth Report</h1><p className="page-subtitle">Enrollment and retention analytics</p></div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {DATE_RANGES.map(r => (
            <button key={r.label} className={`filter-pill ${range === r.label ? 'filter-pill--active' : ''}`} onClick={() => setRange(r.label)}>{r.label}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 'var(--space-4)' }}>
        <StatCard label="Net Athlete Growth"    value={`+${netGrowth}`} icon={<TrendingUp size={18}/>}  iconColor="green" delta={range} deltaDir="up" />
        <StatCard label="New Enrollments"       value={totalNew}        icon={<Users size={18}/>}       iconColor="blue"  delta={range} />
        <StatCard label="Trial → Active Rate"   value={`${convRate}%`}  icon={<Repeat size={18}/>}     iconColor="red"   delta="+3% vs last year" deltaDir="up" />
        <StatCard label="Total Lapsed"          value={totalLapsed}     icon={<TrendingDown size={18}/>}iconColor="amber" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
        <Card>
          <CardHeader title="Enrollment Trend" subtitle={`New vs lapsed — ${range}`} />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }} barSize={12}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="new"    name="New"    fill="#7C7B2A"             radius={[3, 3, 0, 0]} />
              <Bar dataKey="lapsed" name="Lapsed" fill="var(--text-muted)"  radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <CardHeader title="Net Growth Trend" subtitle={`Monthly net change — ${range}`} />
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="net" name="Net Growth" stroke="#7C7B2A" strokeWidth={2.5} dot={{ fill: '#7C7B2A', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card>
        <CardHeader title="Lifecycle Stage Distribution" subtitle="Current athlete breakdown by stage" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 'var(--space-4)' }}>
          {lifecycleSummary.map(s => {
            const colors = { Trial: 'var(--info)', Active: 'var(--success)', 'At-Risk': 'var(--warning)', Lapsed: 'var(--red-primary)', Alumni: 'var(--text-muted)' };
            const total = lifecycleSummary.reduce((sum, x) => sum + x.count, 0);
            return (
              <div key={s.stage} style={{ textAlign: 'center', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-primary)', transition: 'all 0.2s', cursor: 'default' }}>
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: colors[s.stage] || 'var(--text-primary)', lineHeight: 1 }}>{s.count}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)', fontWeight: 600 }}>{s.stage}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{Math.round((s.count / total) * 100)}%</div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default GrowthReportPage;
