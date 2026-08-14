export const dummyOpponents = [
  { id: 'OPP-001', name: 'Jin-Soo Kwon', ageGroup: 'U18', weightCategory: '-68kg', belt: 'Black (1st Dan)', style: 'Aggressive', academy: 'Dragon Fire TKD', matchesObserved: 5, lastObserved: '2026-07-15', flagStatus: 'Recruitment Flag', coach: 'Master Kim' },
  { id: 'OPP-002', name: 'Elena Marchetti', ageGroup: 'Senior', weightCategory: '-57kg', belt: 'Black (2nd Dan)', style: 'Technical', academy: 'Roma TKD Club', matchesObserved: 3, lastObserved: '2026-06-20', flagStatus: 'Watch', coach: 'Coach Park' },
  { id: 'OPP-003', name: 'Abdul Rahman', ageGroup: 'U21', weightCategory: '-80kg', belt: 'Black (1st Dan)', style: 'Power', academy: 'Gulf Warriors', matchesObserved: 7, lastObserved: '2026-08-01', flagStatus: 'Recruitment Flag', coach: 'Master Kim' },
  { id: 'OPP-004', name: 'Mei Xiu Chen', ageGroup: 'Senior', weightCategory: '-53kg', belt: 'Black (3rd Dan)', style: 'Counter-attack', academy: 'Shanghai TKD', matchesObserved: 2, lastObserved: '2026-05-10', flagStatus: 'None', coach: 'Coach Lee' },
  { id: 'OPP-005', name: 'Baptiste Moreau', ageGroup: 'U18', weightCategory: '-73kg', belt: 'Red', style: 'Flexible', academy: 'Paris Elite TKD', matchesObserved: 4, lastObserved: '2026-07-25', flagStatus: 'Watch', coach: 'Coach Park' },
  { id: 'OPP-006', name: 'Yosef Ben-David', ageGroup: 'U21', weightCategory: '-63kg', belt: 'Black (1st Dan)', style: 'Aggressive', academy: 'Tel Aviv Fighters', matchesObserved: 6, lastObserved: '2026-08-05', flagStatus: 'Recruitment Flag', coach: 'Master Kim' },
];

export const dummyRecruitmentFlags = [
  { id: 'REC-001', opponent: 'Jin-Soo Kwon', currentAcademy: 'Dragon Fire TKD', coach: 'Master Kim', reason: 'Exceptional technique, high medal record. Strong U18 fighter.', dateFlagged: '2026-07-15', priority: 'High', status: 'Approved', outreachStatus: 'Outreach' },
  { id: 'REC-002', opponent: 'Abdul Rahman', currentAcademy: 'Gulf Warriors', coach: 'Master Kim', reason: 'Dominant power kicks. Looking to relocate to NY area.', dateFlagged: '2026-08-01', priority: 'High', status: 'Reviewed', outreachStatus: 'Reviewed' },
  { id: 'REC-003', opponent: 'Yosef Ben-David', currentAcademy: 'Tel Aviv Fighters', coach: 'Master Kim', reason: 'Versatile athlete, expressed interest at tournament.', dateFlagged: '2026-08-05', priority: 'Medium', status: 'Pending', outreachStatus: 'Flagged' },
];
