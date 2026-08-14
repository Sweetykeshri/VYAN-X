import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, User, LogOut, Settings, ChevronDown, Check } from 'lucide-react';
import SearchBar from '../../common/SearchBar/SearchBar';
import { useToast } from '../../common/Toast/Toast';
import './Header.css';

const notifications = [
  { id: 1, text: '3 invoices are overdue — action required', time: '5 min ago', route: '/admin/billing/invoices' },
  { id: 2, text: 'Device VX-BAND-004 is offline (low battery)', time: '22 min ago', route: '/admin/inventory/devices' },
  { id: 3, text: 'Aisha Okonkwo payment reminder sent', time: '1 hr ago', route: '/admin/billing/invoices' },
  { id: 4, text: 'Coach certification expiring in 30 days', time: '3 hrs ago', route: '/admin/compliance/waivers-certs' },
  { id: 5, text: 'New recruitment flag: Yosef Ben-David', time: 'Today', route: '/admin/prospect-ledger/recruitment' },
];

const PAGE_TITLES = {
  '/admin/dashboard': 'Dashboard',
  '/admin/academy/branches': 'Branches',
  '/admin/academy/staff-roles': 'Staff & Roles',
  '/admin/academy/config': 'Configuration',
  '/admin/enrollment/new': 'New Enrollment',
  '/admin/enrollment/lifecycle': 'Lifecycle Board',
  '/admin/enrollment/athletes': 'Athlete Directory',
  '/admin/billing/invoices': 'Invoices',
  '/admin/billing/payment-gateway': 'Payment Gateway',
  '/admin/billing/reminders': 'Payment Reminders',
  '/admin/scheduling/timetable': 'Class Timetable',
  '/admin/scheduling/facility-booking': 'Facility Booking',
  '/admin/staff/coaches': 'Coach Profiles',
  '/admin/staff/payroll': 'Payroll',
  '/admin/inventory/devices': 'Device Inventory',
  '/admin/inventory/assignments': 'Assignment Log',
  '/admin/inventory/auto-reassignment': 'Auto-Reassignment',
  '/admin/prospect-ledger/opponents': 'Opponent Overview',
  '/admin/prospect-ledger/landscape': 'Competitive Landscape',
  '/admin/prospect-ledger/recruitment': 'Recruitment Flags',
  '/admin/prospect-ledger/outreach': 'Prospect Outreach',
  '/admin/marketing/sequences': 'Marketing Sequences',
  '/admin/marketing/prospect-outreach': 'Prospect Outreach',
  '/admin/marketing/referrals': 'Referral Tracking',
  '/admin/analytics/revenue': 'Revenue Dashboard',
  '/admin/analytics/growth': 'Growth Report',
  '/admin/analytics/competitive': 'Competitive Report',
  '/admin/compliance/medical-records': 'Medical Records',
  '/admin/compliance/waivers-certs': 'Waivers & Certifications',
  '/admin/assessment/fitness': 'Fitness Assessment',
  '/admin/assessment/skill':   'Skill Assessment',
};

const Header = ({ sidebarCollapsed, onMobileMenuOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [readNotifs, setReadNotifs] = useState(new Set());
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const pageTitle = PAGE_TITLES[location.pathname] || 'Admin Panel';
  const leftOffset = sidebarCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)';
  const unreadCount = notifications.filter(n => !readNotifs.has(n.id)).length;

  // Close dropdowns on outside click
  useEffect(() => {
    const handle = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // Global search: navigate to matching section
  const handleSearch = (val) => {
    setSearch(val);
    if (!val.trim()) return;
    const lower = val.toLowerCase();
    if (lower.includes('athlete') || lower.includes('member')) navigate('/admin/enrollment/athletes');
    else if (lower.includes('invoice') || lower.includes('payment') || lower.includes('billing')) navigate('/admin/billing/invoices');
    else if (lower.includes('device') || lower.includes('band') || lower.includes('wearable')) navigate('/admin/inventory/devices');
    else if (lower.includes('coach')) navigate('/admin/staff/coaches');
    else if (lower.includes('branch')) navigate('/admin/academy/branches');
    else if (lower.includes('class') || lower.includes('schedule')) navigate('/admin/scheduling/timetable');
    else if (lower.includes('report') || lower.includes('revenue')) navigate('/admin/analytics/revenue');
  };

  const handleNotifClick = (n) => {
    setReadNotifs(prev => new Set([...prev, n.id]));
    setShowNotif(false);
    navigate(n.route);
  };

  const markAllRead = () => {
    setReadNotifs(new Set(notifications.map(n => n.id)));
    toast('All notifications marked as read', 'success');
  };

  return (
    <header className="header" style={{ left: leftOffset }}>
      <div className="header__left">
        <button className="header__menu-btn" onClick={onMobileMenuOpen} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <div className="header__breadcrumb">
          <span className="header__page-title">{pageTitle}</span>
        </div>
      </div>

      <div className="header__right">
        <div className="header__search">
          <SearchBar value={search} onChange={handleSearch} placeholder="Search pages..." />
        </div>

        {/* Notifications */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            className="header__icon-btn"
            onClick={() => { setShowNotif(v => !v); setShowProfile(false); }}
            aria-label="Notifications"
            aria-expanded={showNotif}
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="header__badge" aria-hidden="true" />}
          </button>

          {showNotif && (
            <div className="notif-dropdown">
              <div className="notif-dropdown__header">
                <span className="notif-dropdown__title">Notifications</span>
                <button
                  onClick={markAllRead}
                  style={{ fontSize: 'var(--text-xs)', color: 'var(--red-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                >
                  Mark all read
                </button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="notif-item"
                  onClick={() => handleNotifClick(n)}
                  style={{ cursor: 'pointer' }}
                >
                  <span
                    className="notif-item__dot"
                    style={{ background: readNotifs.has(n.id) ? 'var(--border-highlight)' : 'var(--red-primary)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="notif-item__text" style={{ color: readNotifs.has(n.id) ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                      {n.text}
                    </div>
                    <div className="notif-item__time">{n.time}</div>
                  </div>
                  {readNotifs.has(n.id) && <Check size={12} style={{ color: 'var(--success)', flexShrink: 0 }} />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} style={{ position: 'relative' }}>
          <button
            className="header__profile"
            onClick={() => { setShowProfile(v => !v); setShowNotif(false); }}
            aria-label="Profile menu"
            aria-expanded={showProfile}
          >
            <div className="header__avatar">SA</div>
            <div className="header__profile-info">
              <span className="header__profile-name">Super Admin</span>
              <span className="header__profile-role">vyanx.com</span>
            </div>
            <ChevronDown size={14} style={{ color: 'var(--text-muted)', marginLeft: 2, transform: showProfile ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <div className="profile-dropdown__header">
                <div className="header__avatar" style={{ width: 40, height: 40, fontSize: 'var(--text-sm)' }}>SA</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>Super Admin</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>admin@vyanx.com</div>
                </div>
              </div>
              <div className="profile-dropdown__divider" />
              <button className="profile-dropdown__item" onClick={() => { navigate('/admin/academy/config'); setShowProfile(false); }}>
                <Settings size={15} /> Account Settings
              </button>
              <button className="profile-dropdown__item" onClick={() => { navigate('/admin/academy/staff-roles'); setShowProfile(false); }}>
                <User size={15} /> Manage Staff
              </button>
              <div className="profile-dropdown__divider" />
              <button
                className="profile-dropdown__item profile-dropdown__item--danger"
                onClick={() => { setShowProfile(false); toast('Logged out successfully', 'success'); }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
