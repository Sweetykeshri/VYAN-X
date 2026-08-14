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
          <div className="sidebar__logo">VX</div>
          <div className="sidebar__brand-text">
            <div className="sidebar__brand-name">
              <span>VYAN</span>-X
            </div>
            <div className="sidebar__brand-sub">Taekwondo AI</div>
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
