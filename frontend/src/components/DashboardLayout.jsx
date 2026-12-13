import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, Menu, ShieldCheck } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/useAuth';
import '../styles/dashboard.css';

/**
 * Shared portal layout shell connected to AuthContext and backend logout.
 */
function DashboardLayout({
  portalTitle,
  navItems,
  notificationsPath,
  darkSidebar = false,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, organisation, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const currentItem = navItems.find((item) =>
    location.pathname.startsWith(item.to),
  );
  const pageTitle = currentItem ? currentItem.label : portalTitle;

  async function handleLogout() {
    await logout();
    navigate('/portals');
  }

  const displayName =
    organisation?.organisationName || user?.fullName || user?.email || 'User';

  return (
    <div className="dashboard-shell">
      <Sidebar
        portalTitle={portalTitle}
        navItems={navItems}
        darkTheme={darkSidebar}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="sidebar-mobile-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="dashboard-page-title">{pageTitle}</h1>
          </div>

          <div className="dashboard-topbar-right">
            <span className="badge badge--low">
              <ShieldCheck size={13} />
              <span>API Connected</span>
            </span>

            <Link
              to={notificationsPath}
              className="btn btn-outline btn-sm"
              aria-label="Open notifications"
            >
              <Bell size={16} />
            </Link>

            <span
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--navy-primary)',
              }}
            >
              {displayName}
            </span>
          </div>
        </header>

        <main className="dashboard-content">
          <div
            className="portal-notice"
            style={{
              backgroundColor: 'var(--alert-amber-soft, #fffbeb)',
              borderColor: 'var(--alert-amber-border, #fde68a)',
              color: '#92400e',
              marginBottom: '18px',
            }}
            role="note"
          >
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              <strong>DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION.</strong>{' '}
              Sample records marked Demo are seeded in MySQL for testing and training.
            </span>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
