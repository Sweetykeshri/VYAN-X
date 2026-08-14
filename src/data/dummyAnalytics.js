export const monthlyRevenue = [
  { month: 'Jan', revenue: 28400, target: 25000 },
  { month: 'Feb', revenue: 31200, target: 28000 },
  { month: 'Mar', revenue: 29800, target: 30000 },
  { month: 'Apr', revenue: 34100, target: 32000 },
  { month: 'May', revenue: 36500, target: 35000 },
  { month: 'Jun', revenue: 33200, target: 35000 },
  { month: 'Jul', revenue: 38700, target: 37000 },
  { month: 'Aug', revenue: 41200, target: 40000 },
];

export const enrollmentTrend = [
  { month: 'Jan', new: 12, lapsed: 3, net: 9 },
  { month: 'Feb', new: 18, lapsed: 4, net: 14 },
  { month: 'Mar', new: 14, lapsed: 2, net: 12 },
  { month: 'Apr', new: 22, lapsed: 5, net: 17 },
  { month: 'May', new: 19, lapsed: 3, net: 16 },
  { month: 'Jun', new: 16, lapsed: 6, net: 10 },
  { month: 'Jul', new: 24, lapsed: 4, net: 20 },
  { month: 'Aug', new: 21, lapsed: 2, net: 19 },
];

export const revenueByBranch = [
  { branch: 'Downtown HQ', revenue: 18200 },
  { branch: 'North Campus', revenue: 9800 },
  { branch: 'Westside Branch', revenue: 6400 },
  { branch: 'East Academy', revenue: 4200 },
  { branch: 'South Training Center', revenue: 2600 },
];

export const lifecycleSummary = [
  { stage: 'Trial', count: 8 },
  { stage: 'Active', count: 67 },
  { stage: 'At-Risk', count: 9 },
  { stage: 'Lapsed', count: 14 },
  { stage: 'Alumni', count: 22 },
];

export const competitorData = [
  { academy: 'Dragon Fire TKD', observations: 12, location: 'Queens, NY' },
  { academy: 'Roma TKD Club', observations: 8, location: 'International' },
  { academy: 'Gulf Warriors', observations: 7, location: 'International' },
  { academy: 'Paris Elite TKD', observations: 5, location: 'International' },
  { academy: 'Tel Aviv Fighters', observations: 6, location: 'International' },
];

export const dashboardStats = {
  totalAthletes: 120,
  activeMemberships: 89,
  monthlyRevenue: 41200,
  overduePayments: 8,
  activeBranches: 4,
  activeCoaches: 6,
  deviceInventory: { total: 10, assigned: 7, available: 2, damaged: 1 },
  atRiskAthletes: 9,
};
