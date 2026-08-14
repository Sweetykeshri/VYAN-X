import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout/AdminLayout';

// Dashboard
import DashboardPage from '../pages/Dashboard/DashboardPage';

// Academy Setup
import BranchesPage from '../pages/AcademySetup/Branches/BranchesPage';
import StaffRolesPage from '../pages/AcademySetup/StaffRoles/StaffRolesPage';
import ConfigPage from '../pages/AcademySetup/Config/ConfigPage';

// Enrollment
import NewEnrollmentPage from '../pages/Enrollment/NewEnrollment/NewEnrollmentPage';
import LifecycleBoardPage from '../pages/Enrollment/LifecycleBoard/LifecycleBoardPage';
import AthleteDirectoryPage from '../pages/Enrollment/AthleteDirectory/AthleteDirectoryPage';

// Billing
import InvoicesPage from '../pages/Billing/Invoices/InvoicesPage';
import PaymentGatewayPage from '../pages/Billing/PaymentGateway/PaymentGatewayPage';
import RemindersPage from '../pages/Billing/Reminders/RemindersPage';

// Scheduling
import ClassTimetablePage from '../pages/Scheduling/ClassTimetable/ClassTimetablePage';
import FacilityBookingPage from '../pages/Scheduling/FacilityBooking/FacilityBookingPage';

// Staff
import CoachProfilesPage from '../pages/StaffManagement/CoachProfiles/CoachProfilesPage';
import PayrollPage from '../pages/StaffManagement/Payroll/PayrollPage';

// Inventory
import DeviceListPage from '../pages/Inventory/DeviceList/DeviceListPage';
import AssignmentLogPage from '../pages/Inventory/AssignmentLog/AssignmentLogPage';
import AutoReassignmentPage from '../pages/Inventory/AutoReassignment/AutoReassignmentPage';

// Prospect Ledger
import OpponentOverviewPage from '../pages/ProspectLedger/OpponentOverview/OpponentOverviewPage';
import CompetitiveLandscapePage from '../pages/ProspectLedger/CompetitiveLandscape/CompetitiveLandscapePage';
import RecruitmentFlagsPage from '../pages/ProspectLedger/RecruitmentFlags/RecruitmentFlagsPage';
import OutreachPage from '../pages/ProspectLedger/Outreach/OutreachPage';

// Marketing
import SequencesPage from '../pages/Marketing/Sequences/SequencesPage';
import ProspectOutreachPage from '../pages/Marketing/ProspectOutreach/ProspectOutreachPage';
import ReferralTrackingPage from '../pages/Marketing/ReferralTracking/ReferralTrackingPage';

// Analytics
import RevenueDashboardPage from '../pages/Analytics/RevenueDashboard/RevenueDashboardPage';
import GrowthReportPage from '../pages/Analytics/GrowthReport/GrowthReportPage';
import CompetitiveReportPage from '../pages/Analytics/CompetitiveReport/CompetitiveReportPage';

// Compliance
import MedicalRecordsPage from '../pages/Compliance/MedicalRecords/MedicalRecordsPage';
import WaiversCertsPage from '../pages/Compliance/WaiversCerts/WaiversCertsPage';

// Assessment
import FitnessAssessmentPage from '../pages/Assessment/FitnessAssessment/FitnessAssessmentPage';
import SkillAssessmentPage   from '../pages/Assessment/SkillAssessment/SkillAssessmentPage';

const AdminRoutes = () => (
  <Routes>
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />

      <Route path="academy/branches" element={<BranchesPage />} />
      <Route path="academy/staff-roles" element={<StaffRolesPage />} />
      <Route path="academy/config" element={<ConfigPage />} />

      <Route path="enrollment/new" element={<NewEnrollmentPage />} />
      <Route path="enrollment/lifecycle" element={<LifecycleBoardPage />} />
      <Route path="enrollment/athletes" element={<AthleteDirectoryPage />} />

      <Route path="billing/invoices" element={<InvoicesPage />} />
      <Route path="billing/payment-gateway" element={<PaymentGatewayPage />} />
      <Route path="billing/reminders" element={<RemindersPage />} />

      <Route path="scheduling/timetable" element={<ClassTimetablePage />} />
      <Route path="scheduling/facility-booking" element={<FacilityBookingPage />} />

      <Route path="staff/coaches" element={<CoachProfilesPage />} />
      <Route path="staff/payroll" element={<PayrollPage />} />

      <Route path="inventory/devices" element={<DeviceListPage />} />
      <Route path="inventory/assignments" element={<AssignmentLogPage />} />
      <Route path="inventory/auto-reassignment" element={<AutoReassignmentPage />} />

      <Route path="prospect-ledger/opponents" element={<OpponentOverviewPage />} />
      <Route path="prospect-ledger/landscape" element={<CompetitiveLandscapePage />} />
      <Route path="prospect-ledger/recruitment" element={<RecruitmentFlagsPage />} />
      <Route path="prospect-ledger/outreach" element={<OutreachPage />} />

      <Route path="marketing/sequences" element={<SequencesPage />} />
      <Route path="marketing/prospect-outreach" element={<ProspectOutreachPage />} />
      <Route path="marketing/referrals" element={<ReferralTrackingPage />} />

      <Route path="analytics/revenue" element={<RevenueDashboardPage />} />
      <Route path="analytics/growth" element={<GrowthReportPage />} />
      <Route path="analytics/competitive" element={<CompetitiveReportPage />} />

      <Route path="compliance/medical-records" element={<MedicalRecordsPage />} />
      <Route path="compliance/waivers-certs" element={<WaiversCertsPage />} />

      <Route path="assessment/fitness" element={<FitnessAssessmentPage />} />
      <Route path="assessment/skill"   element={<SkillAssessmentPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
  </Routes>
);

export default AdminRoutes;
