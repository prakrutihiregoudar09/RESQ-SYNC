import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  LayoutGrid,
  Menu,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/landingData';

/**
 * Sticky top navigation bar with smooth section scrolling and portal login links.
 */
function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setLoginMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSectionScroll(event, href) {
    event.preventDefault();
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileOpen(false);
  }

  function handlePortalNavigate(path) {
    setLoginMenuOpen(false);
    setMobileOpen(false);
    navigate(path);
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          href="#home"
          className="brand"
          onClick={(e) => handleSectionScroll(e, '#home')}
          aria-label="RESQ-SYNC Home"
        >
          <span className="brand-mark">
            <Shield size={20} strokeWidth={2.2} />
          </span>
          <span>RESQ-SYNC</span>
        </a>

        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              onClick={(e) => handleSectionScroll(e, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions" ref={dropdownRef}>
          <button
            type="button"
            className="btn btn-primary nav-login-btn"
            onClick={() => setLoginMenuOpen((prev) => !prev)}
            aria-expanded={loginMenuOpen}
            aria-haspopup="menu"
          >
            <span>Login</span>
            <ChevronDown size={16} />
          </button>

          {loginMenuOpen && (
            <div className="login-dropdown" role="menu">
              <button
                type="button"
                className="login-dropdown-item"
                role="menuitem"
                onClick={() => handlePortalNavigate('/portals')}
              >
                <LayoutGrid size={18} color="#123b5d" />
                <span>
                  Portal Selection
                  <span className="login-dropdown-sub">
                    Compare login & registration
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="login-dropdown-item"
                role="menuitem"
                onClick={() => handlePortalNavigate('/citizen-login')}
              >
                <UserCheck size={18} color="#0d9488" />
                <span>
                  Citizen Portal
                  <span className="login-dropdown-sub">
                    Public alerts & SOS access
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="login-dropdown-item"
                role="menuitem"
                onClick={() => handlePortalNavigate('/organisation-login')}
              >
                <Building2 size={18} color="#0d1b34" />
                <span>
                  Organisation Portal
                  <span className="login-dropdown-sub">
                    Agency & command access
                  </span>
                </span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <nav className="mobile-drawer-links" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                onClick={(e) => handleSectionScroll(e, item.href)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mobile-drawer-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handlePortalNavigate('/citizen-login')}
            >
              Citizen Portal
            </button>
            <button
              type="button"
              className="btn btn-secondary-dark"
              onClick={() => handlePortalNavigate('/organisation-login')}
            >
              Organisation Portal
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
