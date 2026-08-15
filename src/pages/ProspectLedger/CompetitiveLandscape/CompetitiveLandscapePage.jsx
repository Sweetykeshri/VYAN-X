import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Card, CardHeader, StatCard } from '../../../components/common/Card/Card';
import { competitorData } from '../../../data/dummyAnalytics';
import { dummyOpponents } from '../../../data/dummyProspects';
import { Eye, Flag, Target } from 'lucide-react';

const BELT_DIST = [
  { name:'Black (1st Dan)', value: 3 },
  { name:'Black (2nd Dan)', value: 1 },
  { name:'Black (3rd Dan)', value: 1 },
  { name:'Red Belt', value: 1 },
];

const WEIGHT_DIST = [
  { cat:'-53kg', count:1 }, { cat:'-57kg', count:1 }, { cat:'-63kg', count:1 },
  { cat:'-68kg', count:1 }, { cat:'-73kg', count:1 }, { cat:'-80kg', count:1 },
];

const COLORS = ['#E10600','#9B0000','#D97706','#2563EB','#16A34A','#7C3AED'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-elevated)', border:'1px solid var(--border-primary)', borderRadius:'var(--radius-md)', padding:'0.625rem 0.875rem' }}>
      <p style={{ color:'var(--text-secondary)', fontSize:'var(--text-xs)' }}>{label || payload[0]?.name}</p>
      <p style={{ color:'var(--red-primary)', fontWeight:700, fontSize:'var(--text-sm)' }}>{payload[0]?.value} observations</p>
    </div>
  );
};

const CompetitiveLandscapePage = () => (
  <div style={{ animation:'fadeIn 0.2s ease forwards', display:'flex', flexDirection:'column', gap:'var(--space-5)' }}>
    <div className="page-header">
      <div><h1 className="page-title">Competitive Landscape</h1><p className="page-subtitle">Analytics derived from opponent scouting data</p></div>
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'var(--space-4)' }}>
      <StatCard label="Opponents Observed"       value={dummyOpponents.length}                                            icon={<Eye size={18}/>}    iconColor="blue" />
      <StatCard label="Rival Academies Tracked"  value={competitorData.length}                                            icon={<Target size={18}/>} iconColor="red" />
      <StatCard label="Watch List"               value={dummyOpponents.filter(o=>o.flagStatus!=='None').length}           icon={<Flag size={18}/>}   iconColor="amber" />
    </div>

    <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:'var(--space-4)' }}>
      <Card>
        <CardHeader title="Top Rival Academies" subtitle="By number of opponents observed" />
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={competitorData} margin={{ top:5, right:5, left:0, bottom:5 }} layout="vertical" barSize={14}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
            <XAxis type="number" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="academy" tick={{ fill:'var(--text-secondary)', fontSize:11 }} axisLine={false} tickLine={false} width={120} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="observations" fill="#E10600" radius={[0,3,3,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <CardHeader title="Belt Distribution" subtitle="Observed opponents" />
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={BELT_DIST} cx="50%" cy="50%" outerRadius={70} dataKey="value" nameKey="name" label={({ name, percent }) => `${Math.round(percent*100)}%`} labelLine={false}>
              {BELT_DIST.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={(val, name) => [val, name]} contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-primary)', borderRadius:'var(--radius-md)' }} />
          </PieChart>
        </ResponsiveContainer>
      </Card>
    </div>

    <Card>
      <CardHeader title="Weight Category Distribution" subtitle="Observed opponents by weight class" />
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={WEIGHT_DIST} margin={{ top:5, right:10, left:0, bottom:0 }} barSize={28}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
          <XAxis dataKey="cat" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" fill="#E10600" radius={[3,3,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>

    <Card>
      <CardHeader title="Top Rival Academies — Rankings" />
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-3)' }}>
        {competitorData.map((academy, i) => (
          <div key={academy.academy} style={{ display:'flex', alignItems:'center', gap:'var(--space-3)', padding:'var(--space-3)', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-primary)' }}>
            <div style={{ width:28, height:28, borderRadius:'50%', background: i===0?'var(--red-primary)':'var(--bg-card)', border:`1px solid ${i===0?'var(--red-primary)':'var(--border-primary)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:'var(--text-xs)', color: i===0?'#fff':'var(--text-muted)', flexShrink:0 }}>#{i+1}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:'var(--text-sm)', color:'var(--text-primary)' }}>{academy.academy}</div>
              <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)' }}>{academy.location}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontWeight:700, color:'var(--text-primary)' }}>{academy.observations}</div>
              <div style={{ fontSize:'var(--text-xs)', color:'var(--text-muted)' }}>observations</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

export default CompetitiveLandscapePage;
