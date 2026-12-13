import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { CONTACT_PLACEHOLDERS, NAV_ITEMS } from '../data/landingData';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Platform footer with summary, smooth-scroll links, portal links, and contact placeholders.
 */
function Footer() {
  function handleSectionScroll(event, href) {
    event.preventDefault();
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <footer id="contact" className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a
              href="#home"
              className="brand"
              onClick={(e) => handleSectionScroll(e, '#home')}
            >
              <span className="brand-mark">
                <Shield size={18} strokeWidth={2.2} />
              </span>
              <span>RESQ-SYNC</span>
            </a>
            <p className="footer-desc">
              An integrated disaster management platform connecting citizens,
              emergency organisations, and response teams for coordinated
              disaster relief.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Navigation</h3>
            <ul className="footer-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="footer-link"
                    onClick={(e) => handleSectionScroll(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Access Portals</h3>
            <ul className="footer-list">
              <li>
                <Link to="/portals" className="footer-link">
                  Portal Selection
                </Link>
              </li>
              <li>
                <Link to="/citizen-login" className="footer-link">
                  Citizen Portal
                </Link>
              </li>
              <li>
                <Link to="/organisation-login" className="footer-link">
                  Organisation Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Contact Information</h3>
            <ul className="footer-list">
              <li className="footer-contact-item">
                <Mail size={16} className="footer-contact-icon" />
                <span>{CONTACT_PLACEHOLDERS.email}</span>
              </li>
              <li className="footer-contact-item">
                <Phone size={16} className="footer-contact-icon" />
                <span>{CONTACT_PLACEHOLDERS.phone}</span>
              </li>
              <li className="footer-contact-item">
                <MapPin size={16} className="footer-contact-icon" />
                <span>{CONTACT_PLACEHOLDERS.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {CURRENT_YEAR} RESQ-SYNC. Disaster Management &
            Emergency Coordination Platform.
          </span>
          <span>Frontend UI Preview &middot; Backend Pending Integration</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
