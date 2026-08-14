export const dummySequences = [
  { id: 'SEQ-001', name: 'Onboarding Drip', trigger: 'New Enrollment', steps: 5, status: 'Active', lastUpdated: '2026-07-01', sent: 142 },
  { id: 'SEQ-002', name: 'Trial-to-Paid Nudge', trigger: 'Trial Start', steps: 3, status: 'Active', lastUpdated: '2026-06-15', sent: 38 },
  { id: 'SEQ-003', name: 'Referral Trigger', trigger: 'Referral Made', steps: 2, status: 'Active', lastUpdated: '2026-05-20', sent: 24 },
  { id: 'SEQ-004', name: 'Re-engagement Campaign', trigger: 'Class Absence 3+', steps: 4, status: 'Paused', lastUpdated: '2026-04-10', sent: 61 },
  { id: 'SEQ-005', name: 'Lapsed Athlete Follow-up', trigger: 'Lifecycle Lapsed', steps: 6, status: 'Active', lastUpdated: '2026-07-20', sent: 29 },
  { id: 'SEQ-006', name: 'Belt Promotion Celebration', trigger: 'Belt Promotion', steps: 2, status: 'Active', lastUpdated: '2026-08-01', sent: 47 },
];

export const dummyReferrals = [
  { id: 'REF-001', source: 'Word of Mouth', referrer: 'Marcus Chen', referredAthlete: 'Noah Williams', conversionStatus: 'Converted', rewardStatus: 'Issued', date: '2026-04-01' },
  { id: 'REF-002', source: 'Social Media', referrer: 'Ethan Brooks', referredAthlete: 'Carlos Vega', conversionStatus: 'Converted', rewardStatus: 'Approved', date: '2026-07-15' },
  { id: 'REF-003', source: 'Word of Mouth', referrer: 'Fatima Al-Rashid', referredAthlete: 'Zara Hassan', conversionStatus: 'Converted', rewardStatus: 'Pending', date: '2026-08-01' },
  { id: 'REF-004', source: 'Email Campaign', referrer: 'Tyler Johnson', referredAthlete: 'Diego Ramirez', conversionStatus: 'In Progress', rewardStatus: 'Pending', date: '2026-08-10' },
];

export const dummyProspectLeads = [
  { id: 'LEAD-001', name: 'Jin-Soo Kwon', sourceCoach: 'Master Kim', priority: 'High', sequence: 'Trial-to-Paid Nudge', outreachStatus: 'Contacted', lastContact: '2026-08-05', academy: 'Dragon Fire TKD' },
  { id: 'LEAD-002', name: 'Abdul Rahman', sourceCoach: 'Master Kim', priority: 'High', sequence: null, outreachStatus: 'Approved', lastContact: null, academy: 'Gulf Warriors' },
  { id: 'LEAD-003', name: 'Yosef Ben-David', sourceCoach: 'Master Kim', priority: 'Medium', sequence: null, outreachStatus: 'Flagged', lastContact: null, academy: 'Tel Aviv Fighters' },
];
