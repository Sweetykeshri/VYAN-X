export const dummyMedicalRecords = [
  { id: 'MED-001', athlete: 'Marcus Chen', athleteId: 'ATH-1001', medicalFlag: false, flagDetail: null, allergies: 'None', emergencyContact: 'Li Chen', emergencyPhone: '+1 555-0100', lastUpdated: '2026-01-15' },
  { id: 'MED-002', athlete: 'Aisha Okonkwo', athleteId: 'ATH-1002', medicalFlag: true, flagDetail: 'Asthma (mild) — inhaler required during training', allergies: 'Penicillin', emergencyContact: 'Emeka Okonkwo', emergencyPhone: '+1 555-0103', lastUpdated: '2026-02-01' },
  { id: 'MED-003', athlete: 'Diego Ramirez', athleteId: 'ATH-1003', medicalFlag: false, flagDetail: null, allergies: 'Peanuts — EpiPen on site', emergencyContact: 'Sofia Ramirez', emergencyPhone: '+1 555-0105', lastUpdated: '2026-07-20' },
  { id: 'MED-004', athlete: 'Tyler Johnson', athleteId: 'ATH-1007', medicalFlag: true, flagDetail: 'Knee injury history — no full-contact sparring without clearance', allergies: 'None', emergencyContact: 'Linda Johnson', emergencyPhone: '+1 555-0113', lastUpdated: '2026-03-10' },
  { id: 'MED-005', athlete: 'Fatima Al-Rashid', athleteId: 'ATH-1008', medicalFlag: true, flagDetail: 'Latex allergy — ensure gloves are latex-free', allergies: 'Latex', emergencyContact: 'Omar Al-Rashid', emergencyPhone: '+1 555-0115', lastUpdated: '2026-02-20' },
  { id: 'MED-006', athlete: 'Priya Patel', athleteId: 'ATH-1004', medicalFlag: false, flagDetail: null, allergies: 'None', emergencyContact: 'Raj Patel', emergencyPhone: '+1 555-0107', lastUpdated: '2026-01-20' },
];

export const dummyWaivers = [
  { id: 'WAV-001', athlete: 'Marcus Chen', type: 'General Liability Waiver', signedDate: '2026-01-15', expiryDate: '2027-01-15', status: 'Valid' },
  { id: 'WAV-002', athlete: 'Aisha Okonkwo', type: 'General Liability Waiver', signedDate: '2026-02-01', expiryDate: '2027-02-01', status: 'Valid' },
  { id: 'WAV-003', athlete: 'Diego Ramirez', type: 'Minor Consent Form', signedDate: '2026-07-20', expiryDate: '2027-07-20', status: 'Valid' },
  { id: 'WAV-004', athlete: 'Tyler Johnson', type: 'General Liability Waiver', signedDate: '2025-03-10', expiryDate: '2026-03-10', status: 'Expired' },
  { id: 'WAV-005', athlete: 'Fatima Al-Rashid', type: 'Medical Consent Waiver', signedDate: '2026-02-20', expiryDate: '2026-09-01', status: 'Expiring Soon' },
  { id: 'WAV-006', athlete: 'Noah Williams', type: 'Minor Consent Form', signedDate: '2026-04-05', expiryDate: '2027-04-05', status: 'Valid' },
];

export const dummyCoachCerts = [
  { id: 'CERT-001', coach: 'Master Jin-Ho Kim', certification: 'World Taekwondo Federation - Master Instructor', issuedDate: '2018-06-01', expiryDate: '2027-06-01', status: 'Valid' },
  { id: 'CERT-002', coach: 'Master Jin-Ho Kim', certification: 'First Aid & CPR', issuedDate: '2025-03-01', expiryDate: '2027-03-01', status: 'Valid' },
  { id: 'CERT-003', coach: 'Coach Min-Jun Park', certification: 'WTF Certified Coach Level 2', issuedDate: '2020-09-15', expiryDate: '2026-09-15', status: 'Expiring Soon' },
  { id: 'CERT-004', coach: 'Coach Ji-Young Lee', certification: 'WTF Certified Coach Level 1', issuedDate: '2022-01-10', expiryDate: '2025-01-10', status: 'Expired' },
  { id: 'CERT-005', coach: 'Coach Van Nguyen', certification: 'First Aid & CPR', issuedDate: '2024-04-01', expiryDate: '2026-04-01', status: 'Expired' },
  { id: 'CERT-006', coach: 'Coach Ji-Young Lee', certification: 'First Aid & CPR', issuedDate: '2026-01-15', expiryDate: '2028-01-15', status: 'Valid' },
];
