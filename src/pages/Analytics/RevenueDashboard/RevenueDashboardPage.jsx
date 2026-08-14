import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { monthlyRevenue, revenueByBranch } from '../../../data/dummyAnalytics';
import { formatCurrency } from '../../../utils/formatters';
import { DollarSign, TrendingUp, TrendingDown, Percent } from 'lucide-react';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-primary)', borderRadius:'var(--radius-md)', padding:'0.625rem 0.875rem' }}>
      <p style={{ color:'var(--text-secondary)', fontSize:'var(--text-xs)', marginBottom:4 }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color:p.color, fontWeight:600, fontSize:'var(--text-sm)' }}>
          {p.name}: {typeof p.value==='number' ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

const totalRevenue = monthlyRevenue.reduce((s,m) => s+m.revenue, 0);
const lastMonthRev = monthlyRevenue[monthlyRevenue.length-1]?.revenue || 0;
const prevMonthRev = monthlyRevenue[monthlyRevenue.length-2]?.revenue || 1;
const growth = (((lastMonthRev - prevMonthRev) / prevMonthRev) * 100).toFixed(1);

const RevenueDashboardPage = () => (
  <div style={{ animation:'fadeIn 0.2s ease forwards', display:'flex', flexDirection:'column', gap:'var(--space-5)' }}>
    <div className="page-header">
      <div><h1 className="page-title">Revenue Dashboard</h1><p className="page-subtitle">Financial performance overview — 2026</p></div>
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'var(--space-4)' }}>
      <StatCard label="Total Revenue (YTD)" value={formatCurrency(totalRevenue)} icon={<DollarSign size={18}/>} iconColor="green" delta="+18.4% vs last year" deltaDir="up" />
      <StatCard label="Monthly Revenue" value={formatCurrency(lastMonthRev)} icon={<TrendingUp size={18}/>} iconColor="green" delta={`${growth > 0 ? '+' : ''}${growth}% vs last month`} deltaDir={growth > 0 ? 'up' : 'down'} />
      <StatCard label="Outstanding Amount" value={formatCurrency(3840)} icon={<TrendingDown size={18}/>} iconColor="amber" delta="8 overdue invoices" deltaDir="down" />
      <StatCard label="Churn Rate" value="4.2%" icon={<Percent size={18}/>} iconColor="red" delta="-0.8% vs last month" deltaDir="up" />
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:'var(--space-4)' }}>
      <Card>
        <CardHeader title="Monthly Revenue vs Target" subtitle="8-month trend" />
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={monthlyRevenue} margin={{ top:5, right:10, left:0, bottom:0 }}>
            <defs>
              <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E10600" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#E10600" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey="month" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#E10600" strokeWidth={2.5} fill="url(#revGrad2)" />
            <Area type="monotone" dataKey="target" name="Target" stroke="var(--border-highlight)" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <CardHeader title="Revenue by Branch" />
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)', marginTop:'var(--space-2)' }}>
          {revenueByBranch.map((b, i) => {
            const maxRev = Math.max(...revenueByBranch.map(x => x.revenue));
            const pct = Math.round((b.revenue / maxRev) * 100);
            return (
              <div key={b.branch}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                  <span style={{ fontSize:'var(--text-xs)', color:'var(--text-secondary)' }}>{b.branch}</span>
                  <span style={{ fontSize:'var(--text-xs)', fontWeight:700, color:'var(--text-primary)' }}>{formatCurrency(b.revenue)}</span>
                </div>
                <div style={{ height:5, background:'var(--bg-elevated)', borderRadius:'var(--radius-full)', overflow:'hidden', border:'1px solid var(--border-subtle)' }}>
                  <div style={{ height:'100%', width:`${pct}%`, background: i===0?'#E10600':'var(--info)', borderRadius:'var(--radius-full)' }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>

    <Card>
      <CardHeader title="Payment Collection Rate" subtitle="Monthly breakdown" />
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={monthlyRevenue} margin={{ top:5, right:10, left:0, bottom:0 }} barSize={22}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
          <XAxis dataKey="month" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`} />
          <Tooltip content={<ChartTooltip />} />
          <Bar dataKey="revenue" name="Revenue" fill="#E10600" radius={[3,3,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  </div>
);

export default RevenueDashboardPage;
