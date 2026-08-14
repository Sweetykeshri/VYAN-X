export const dummyDevices = [
  { id: 'DEV-001', bandId: 'VX-BAND-001', type: 'Performance Band', athlete: 'Marcus Chen', athleteId: 'ATH-1001', battery: 85, syncStatus: 'Synced', lastSync: '2026-08-13T08:30:00', condition: 'Excellent', branch: 'Downtown HQ', assignedDate: '2026-01-15' },
  { id: 'DEV-002', bandId: 'VX-BAND-002', type: 'Performance Band', athlete: 'Aisha Okonkwo', athleteId: 'ATH-1002', battery: 42, syncStatus: 'Synced', lastSync: '2026-08-13T07:45:00', condition: 'Good', branch: 'North Campus', assignedDate: '2026-02-01' },
  { id: 'DEV-003', bandId: 'VX-BAND-003', type: 'Performance Band', athlete: 'Ethan Brooks', athleteId: 'ATH-1005', battery: 12, syncStatus: 'Syncing', lastSync: '2026-08-12T22:00:00', condition: 'Good', branch: 'East Academy', assignedDate: '2026-01-01' },
  { id: 'DEV-004', bandId: 'VX-BAND-004', type: 'Performance Band', athlete: 'Tyler Johnson', athleteId: 'ATH-1007', battery: 0, syncStatus: 'Offline', lastSync: '2026-08-10T14:00:00', condition: 'Fair', branch: 'South Training Center', assignedDate: '2026-03-10' },
  { id: 'DEV-005', bandId: 'VX-BAND-005', type: 'Heart Monitor Band', athlete: 'Fatima Al-Rashid', athleteId: 'ATH-1008', battery: 67, syncStatus: 'Synced', lastSync: '2026-08-13T09:00:00', condition: 'Excellent', branch: 'North Campus', assignedDate: '2026-02-20' },
  { id: 'DEV-006', bandId: 'VX-BAND-006', type: 'Performance Band', athlete: 'Unassigned', athleteId: null, battery: 100, syncStatus: 'Offline', lastSync: null, condition: 'Excellent', branch: 'Downtown HQ', assignedDate: null },
  { id: 'DEV-007', bandId: 'VX-BAND-007', type: 'Performance Band', athlete: 'Unassigned', athleteId: null, battery: 100, syncStatus: 'Offline', lastSync: null, condition: 'Good', branch: 'Downtown HQ', assignedDate: null },
  { id: 'DEV-008', bandId: 'VX-BAND-008', type: 'Motion Sensor', athlete: 'Noah Williams', athleteId: 'ATH-1011', battery: 55, syncStatus: 'Error', lastSync: '2026-08-11T16:00:00', condition: 'Fair', branch: 'Downtown HQ', assignedDate: '2026-04-05' },
  { id: 'DEV-009', bandId: 'VX-BAND-009', type: 'Performance Band', athlete: 'Priya Patel', athleteId: 'ATH-1004', battery: 78, syncStatus: 'Synced', lastSync: '2026-08-13T06:30:00', condition: 'Good', branch: 'Downtown HQ', assignedDate: '2026-01-20' },
  { id: 'DEV-010', bandId: 'VX-BAND-010', type: 'Performance Band', athlete: 'Unassigned', athleteId: null, battery: 95, syncStatus: 'Offline', lastSync: null, condition: 'Damaged', branch: 'Westside Branch', assignedDate: null },
];

export const dummyAssignmentLog = [
  { id: 'LOG-001', bandId: 'VX-BAND-001', athlete: 'Marcus Chen', assignedDate: '2026-01-15', returnedDate: null, assignedBy: 'James Park', status: 'Active', notes: 'Standard assignment' },
  { id: 'LOG-002', bandId: 'VX-BAND-003', athlete: 'Yuna Kim', assignedDate: '2025-08-01', returnedDate: '2026-06-05', assignedBy: 'James Park', status: 'Returned', notes: 'Returned after lapse' },
  { id: 'LOG-003', bandId: 'VX-BAND-004', athlete: 'Carlos Vega', assignedDate: '2025-09-01', returnedDate: '2025-12-15', assignedBy: 'Carlos Mendes', status: 'Damaged', notes: 'Dropped during sparring' },
  { id: 'LOG-004', bandId: 'VX-BAND-002', athlete: 'Aisha Okonkwo', assignedDate: '2026-02-01', returnedDate: null, assignedBy: 'Linda Chen', status: 'Active', notes: '' },
  { id: 'LOG-005', bandId: 'VX-BAND-005', athlete: 'Fatima Al-Rashid', assignedDate: '2026-02-20', returnedDate: null, assignedBy: 'Linda Chen', status: 'Active', notes: '' },
  { id: 'LOG-006', bandId: 'VX-BAND-009', athlete: 'Sophie Laurent', assignedDate: '2025-05-10', returnedDate: '2026-03-20', assignedBy: 'James Park', status: 'Returned', notes: 'Alumni — auto returned' },
  { id: 'LOG-007', bandId: 'VX-BAND-006', athlete: 'Diego Ramirez', assignedDate: '2025-11-01', returnedDate: '2025-12-01', assignedBy: 'Carlos Mendes', status: 'Lost', notes: 'Reported lost by athlete' },
];
