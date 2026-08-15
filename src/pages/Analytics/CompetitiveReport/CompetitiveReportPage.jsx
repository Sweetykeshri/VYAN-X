import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { competitorData } from '../../../data/dummyAnalytics';
import { dummyOpponents } from '../../../data/dummyProspects';
import { Eye, Target, TrendingUp, Shield } from 'lucide-react';
import StatusBadge from '../../../components/common/StatusBadge/StatusBadge';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-primary)', borderRadius:'var(--radius-md)', padding:'0.625rem 0.875rem' }}>
      <p style={{ color:'var(--text-secondary)', fontSize:'var(--text-xs)' }}>{label}</p>
      <p style={{ color:'var(--red-primary)', fontWeight:700, fontSize:'var(--text-sm)' }}>{payload[0]?.value} observations</p>
    </div>
  );
};

const CompetitiveReportPage = () => (
  <div style={{ animation:'fadeIn 0.2s ease forwards', display:'flex', flexDirection:'column', gap:'var(--space-5)' }}>
    <div className="page-header">
      <div><h1 className="page-title">Competitive Report</h1><p className="page-subtitle">Scouting intelligence and recruitment analytics</p></div>
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'var(--space-4)' }}>
      <StatCard label="Opponents Scouted"   value={dummyOpponents.length}                                              icon={<Eye size={18}/>}      iconColor="blue" />
      <StatCard label="Rival Academies"     value={competitorData.length}                                              icon={<Target size={18}/>}   iconColor="red" />
      <StatCard label="Watch List"          value={dummyOpponents.filter(o=>o.flagStatus==='Watch').length}            icon={<Shield size={18}/>}   iconColor="amber" />
      <StatCard label="Top Observed Style"  value="Aggressive"                                                         icon={<TrendingUp size={18}/>}iconColor="green" />
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-4)' }}>
      <Card>
        <CardHeader title="Top Rival Academies" subtitle="By observation frequency" />
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={competitorData} layout="vertical" margin={{ top:5, right:10, left:0, bottom:0 }} barSize={14}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
            <XAxis type="number" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="academy" tick={{ fill:'var(--text-secondary)', fontSize:10 }} axisLine={false} tickLine={false} width={120} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="observations" fill="#E10600" radius={[0,3,3,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <CardHeader title="Watch List" subtitle="Opponents marked for monitoring" />
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)', marginTop:'var(--space-2)' }}>
          {dummyOpponents.filter(o => o.flagStatus !== 'None').map(o => (
            <div key={o.id} style={{ display:'flex', alignItems:'center', gap:'var(--space-3)', padding:'var(--space-3)', background:'var(--bg-elevated)', border:'1px solid var(--border-primary)', borderRadius:'var(--radius-md)' }}>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:'var(--text-sm)', color:'var(--text-primary)' }}>{o.name}</div>
                <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)' }}>{o.academy} · {o.ageGroup}</div>
              </div>
              <StatusBadge status={o.flagStatus === 'Recruitment Flag' ? 'High' : 'Medium'} size="sm" />
              <StatusBadge status={o.belt} size="sm" />
            </div>
          ))}
        </div>
      </Card>
    </div>

    <Card>
      <CardHeader title="Competitor Trends" subtitle="Most observed rival academies over time" />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:'var(--space-4)' }}>
        {competitorData.map((c, i) => (
          <div key={c.academy} style={{ textAlign:'center', padding:'var(--space-4)', background:'var(--bg-elevated)', borderRadius:'var(--radius-lg)', border:'1px solid var(--border-primary)' }}>
            <div style={{ fontSize:'var(--text-2xl)', fontWeight:800, color: i===0 ? 'var(--red-primary)' : 'var(--text-primary)', lineHeight:1 }}>{c.observations}</div>
            <div style={{ fontSize:'var(--text-xs)', color:'var(--text-secondary)', fontWeight:600, marginTop:'var(--space-1)' }}>{c.academy.split(' ').slice(0,2).join(' ')}</div>
            <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)', marginTop:2 }}>{c.location}</div>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

export default CompetitiveReportPage;
