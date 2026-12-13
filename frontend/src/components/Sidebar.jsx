import { NavLink, Link } from 'react-router-dom';
import { LogOut, Shield, X } from 'lucide-react';

/**
 * Reusable portal navigation sidebar supporting light (Citizen) and dark navy (Organisation) themes.
 */
function Sidebar({
  portalTitle,
  navItems,
  darkTheme = false,
  isOpen = false,
  onClose,
  onLogout,
}) {
  return (
    <aside
      className={`sidebar ${darkTheme ? 'sidebar--dark' : ''} ${
        isOpen ? 'sidebar--open' : ''
      }`}
      aria-label={`${portalTitle} Navigation`}
    >
      <div className="sidebar-header">
        <Link to="/" className="sidebar-brand">
          <span className="brand-mark">
            <Shield size={18} strokeWidth={2.2} />
          </span>
          <span>RESQ-SYNC</span>
        </Link>

        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <div className="sidebar-role-tag">{portalTitle}</div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
              }
            >
              <IconComponent size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="btn btn-outline"
          style={{ width: '100%' }}
          onClick={onLogout}
        >
          <LogOut size={16} />
          <span>Exit Portal</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
