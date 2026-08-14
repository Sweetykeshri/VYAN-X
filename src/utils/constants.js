export const BELT_RANKS = [
  'White', 'Yellow', 'Orange', 'Green', 'Blue', 'Brown', 'Red', 'Black (1st Dan)',
  'Black (2nd Dan)', 'Black (3rd Dan)', 'Black (4th Dan)', 'Black (5th Dan)',
];

export const ROLES = [
  'Super Admin', 'Admin', 'Branch Manager', 'Head Coach', 'Coach', 'Finance Staff', 'Reception Staff',
];

export const LIFECYCLE_STAGES = ['Trial', 'Active', 'At-Risk', 'Lapsed', 'Alumni'];

export const MEMBERSHIP_PLANS = [
  { id: 'monthly', label: 'Monthly', price: 120 },
  { id: 'quarterly', label: 'Quarterly (3 months)', price: 320 },
  { id: 'biannual', label: 'Bi-Annual (6 months)', price: 600 },
  { id: 'annual', label: 'Annual (12 months)', price: 1100 },
];

export const PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'Bank Transfer', 'Cash', 'Stripe', 'PayPal'];

export const INVOICE_STATUSES = ['Paid', 'Due', 'Overdue', 'Failed', 'Cancelled'];

export const DEVICE_CONDITIONS = ['Excellent', 'Good', 'Fair', 'Damaged', 'Lost'];

export const BRANCHES = [
  'Downtown HQ', 'North Campus', 'Westside Branch', 'East Academy', 'South Training Center',
];

export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const CLASS_TYPES = ['Beginner', 'Intermediate', 'Advanced', 'Elite', 'Kids', 'Adults', 'Competition Prep'];

export const RECRUITMENT_PRIORITIES = ['High', 'Medium', 'Low'];

export const SEQUENCE_TRIGGERS = [
  'New Enrollment', 'Trial Start', 'Payment Overdue', 'Lifecycle Lapsed',
  'Referral Made', 'Class Absence 3+', 'Belt Promotion',
];

export const OUTREACH_CHANNELS = ['Email', 'SMS', 'App Notification', 'WhatsApp'];

export const ITEMS_PER_PAGE = 10;
