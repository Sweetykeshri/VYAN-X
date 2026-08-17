import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { navGroups } from './navConfig';
import './Sidebar.css';

const Sidebar = ({ collapsed, onToggle, mobileOpen, onMobileClose }) => {
  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onMobileClose} aria-hidden="true" />
      )}
      <aside
        className={[
          'sidebar',
          collapsed ? 'sidebar--collapsed' : '',
          mobileOpen ? 'sidebar--mobile-open' : '',
        ].filter(Boolean).join(' ')}
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className="sidebar__brand">
          {/* Admin icon — olive-bordered rounded square with a grid/dashboard SVG */}
          <div className="sidebar__logo-icon">
            <svg
              width="22" height="22" viewBox="0 0 24 24"
              fill="none" stroke="#A0A030" strokeWidth="1.75"
              strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
            >
              {/* Dashboard / admin panel grid icon */}
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>

          <div className="sidebar__brand-text">
            <div className="sidebar__brand-name">
              KREED <span>ADMIN</span>
            </div>
            <div className="sidebar__brand-sub">TAEKWONDO DASHBOARD</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar__nav">
          {navGroups.map((group) => (
            <div key={group.label} className="sidebar__group">
              <div className="sidebar__group-label">{group.label}</div>
              {group.items.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `sidebar__item ${isActive ? 'sidebar__item--active' : ''}`
                  }
                  title={collapsed ? label : undefined}
                  onClick={mobileOpen ? onMobileClose : undefined}
                >
                  <span className="sidebar__item-icon">
                    <Icon size={18} strokeWidth={1.75} />
                  </span>
                  <span className="sidebar__item-label">{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="sidebar__footer">
          <button
            className="sidebar__collapse-btn"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed
              ? <ChevronsRight size={18} />
              : <ChevronsLeft size={18} />
            }
            <span>Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
