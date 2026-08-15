/* ─────────────────────────────────────────────────────────────────
   Opponent / Prospect scouting data
   ───────────────────────────────────────────────────────────────── */

export const dummyOpponents = [
  {
    id: 'OPP-001',
    name: 'Aisha Okonkwo',
    ageGroup: 'Senior',
    weightCategory: '-57kg',
    age: 22,
    height: '168 cm',
    belt: 'Black (3rd Dan)',
    experience: '5+ Years',
    style: 'Aggressive',
    dominantStance: 'Right Leg',
    fightStyle: 'Aggressive',
    academy: 'Elite Taekwondo Academy',
    coach: 'Master Kim',
    matchesObserved: 12,
    lastObserved: '2026-08-05',
    flagStatus: 'Watch',
    winRate: 66.7,
    wins: 8,
    totalMatches: 12,
    totalPointsScored: 248,
    avgPointsScored: 20.7,
    totalPointsConceded: 162,
    avgPointsConceded: 13.5,
    dominantStancePct: 78,

    strengths: [
      { name: 'Turning Kick (Dollyeo Chagi)', pct: 85 },
      { name: 'Roundhouse Kick',              pct: 78 },
      { name: 'Counter Attack',               pct: 72 },
      { name: 'Speed & Footwork',             pct: 70 },
      { name: 'Stamina',                      pct: 65 },
    ],

    weaknesses: [
      { name: 'Body Defense',        pct: 42 },
      { name: 'Head Defense',        pct: 48 },
      { name: 'Distance Management', pct: 50 },
      { name: 'Left Side Exposure',  pct: 45 },
      { name: 'Against Low Kick',    pct: 47 },
    ],

    attackZones: [
      { zone: 'Head',  pct: 42, color: '#E10600' },
      { zone: 'Body',  pct: 28, color: '#16A34A' },
      { zone: 'Chest', pct: 18, color: '#2563EB' },
      { zone: 'Legs',  pct: 12, color: '#D97706' },
    ],

    techniques: [
      { name: 'Turning Kick',      usage: 38, successRate: 68 },
      { name: 'Roundhouse Kick',   usage: 28, successRate: 82 },
      { name: 'Front Kick',        usage: 15, successRate: 55 },
      { name: 'Side Kick',         usage: 10, successRate: 48 },
      { name: 'Push Kick',         usage: 5,  successRate: 50 },
      { name: 'Spinning Back Kick',usage: 4,  successRate: 60 },
    ],

    recentMatches: [
      { date: '15 May 2026', opponent: 'Arjun Verma',    result: 'Win',  score: '22 - 15', tournament: 'State Championship' },
      { date: '10 May 2026', opponent: 'Ishaan Patel',   result: 'Win',  score: '18 - 12', tournament: 'State Championship' },
      { date: '05 May 2026', opponent: 'Kabir Malhotra', result: 'Loss', score: '14 - 16', tournament: 'National Selection' },
      { date: '28 Apr 2026', opponent: 'Vivaan Kumar',   result: 'Win',  score: '20 - 11', tournament: 'National Selection' },
      { date: '22 Apr 2026', opponent: 'Devansh Reddy',  result: 'Win',  score: '19 - 10', tournament: 'City Tournament' },
    ],

    performanceTrend: [
      { month: 'Mar 2026', scored: 18.3, conceded: 12.5 },
      { month: 'Apr 2026', scored: 20.1, conceded: 13.2 },
      { month: 'May 2026', scored: 23.6, conceded: 14.7 },
    ],

    achievements: [
      { title: 'State Champion 2024',  medal: 'gold' },
      { title: 'National Bronze 2023', medal: 'bronze' },
    ],

    keyInsights: [
      'Strong in turning & roundhouse kicks. Keep distance and avoid predictable patterns.',
      'Body defense is weak — target body with front & side kicks.',
      'Tends to attack more from left side.',
      'Stamina drops in last 30 seconds of each round.',
    ],

    recommendations: [
      'Use movement + counter attacks.',
      'Exploit left side exposure.',
      'Maintain distance and score on body.',
      'Increase pressure in final 30 seconds.',
    ],
  },
];
