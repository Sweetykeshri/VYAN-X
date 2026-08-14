import {
  LayoutDashboard, GitBranch, Users, Settings, UserPlus, Kanban, BookUser,
  FileText, CreditCard, Bell, Calendar, Building2, UserCog, DollarSign,
  Cpu, ClipboardList, RefreshCw, Eye, BarChart3, Flag, Send,
  Layers, Megaphone, GitMerge, TrendingUp, PieChart, ShieldCheck, HeartPulse, Award,
  Activity, Video
} from 'lucide-react';

export const navGroups = [
  {
    label: 'Dashboard',
    items: [
      { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Academy Setup',
    items: [
      { label: 'Branches', path: '/admin/academy/branches', icon: GitBranch },
      { label: 'Staff & Roles', path: '/admin/academy/staff-roles', icon: Users },
      { label: 'Config', path: '/admin/academy/config', icon: Settings },
    ],
  },
  {
    label: 'Enrollment & Athletes',
    items: [
      { label: 'New Enrollment', path: '/admin/enrollment/new', icon: UserPlus },
      { label: 'Lifecycle Board', path: '/admin/enrollment/lifecycle', icon: Kanban },
      { label: 'Athlete Directory', path: '/admin/enrollment/athletes', icon: BookUser },
    ],
  },
  {
    label: 'Assessment',
    items: [
      { label: 'Fitness Assessment', path: '/admin/assessment/fitness', icon: Activity },
      { label: 'Skill Assessment',   path: '/admin/assessment/skill',   icon: Video },
    ],
  },
  {
    label: 'Billing & Payments',
    items: [
      { label: 'Invoices', path: '/admin/billing/invoices', icon: FileText },
      { label: 'Payment Gateway', path: '/admin/billing/payment-gateway', icon: CreditCard },
      { label: 'Reminders', path: '/admin/billing/reminders', icon: Bell },
    ],
  },
  {
    label: 'Scheduling',
    items: [
      { label: 'Class Timetable', path: '/admin/scheduling/timetable', icon: Calendar },
      { label: 'Facility Booking', path: '/admin/scheduling/facility-booking', icon: Building2 },
    ],
  },
  {
    label: 'Staff Management',
    items: [
      { label: 'Coach Profiles', path: '/admin/staff/coaches', icon: UserCog },
      { label: 'Payroll', path: '/admin/staff/payroll', icon: DollarSign },
    ],
  },
  {
    label: 'Equipment / Wearables',
    items: [
      { label: 'Device List', path: '/admin/inventory/devices', icon: Cpu },
      { label: 'Assignment Log', path: '/admin/inventory/assignments', icon: ClipboardList },
      { label: 'Auto-Reassignment', path: '/admin/inventory/auto-reassignment', icon: RefreshCw },
    ],
  },
  {
    label: 'Prospect Ledger',
    items: [
      { label: 'Opponent Overview', path: '/admin/prospect-ledger/opponents', icon: Eye },
      { label: 'Competitive Landscape', path: '/admin/prospect-ledger/landscape', icon: BarChart3 },
      { label: 'Recruitment Flags', path: '/admin/prospect-ledger/recruitment', icon: Flag },
      { label: 'Outreach', path: '/admin/prospect-ledger/outreach', icon: Send },
    ],
  },
  {
    label: 'Marketing Automation',
    items: [
      { label: 'Sequences', path: '/admin/marketing/sequences', icon: Layers },
      { label: 'Prospect Outreach', path: '/admin/marketing/prospect-outreach', icon: Megaphone },
      { label: 'Referral Tracking', path: '/admin/marketing/referrals', icon: GitMerge },
    ],
  },
  {
    label: 'Business Analytics',
    items: [
      { label: 'Revenue Dashboard', path: '/admin/analytics/revenue', icon: TrendingUp },
      { label: 'Growth Report', path: '/admin/analytics/growth', icon: PieChart },
      { label: 'Competitive Report', path: '/admin/analytics/competitive', icon: BarChart3 },
    ],
  },
  {
    label: 'Compliance & Records',
    items: [
      { label: 'Medical Records', path: '/admin/compliance/medical-records', icon: HeartPulse },
      { label: 'Waivers & Certs', path: '/admin/compliance/waivers-certs', icon: Award },
    ],
  },
];
