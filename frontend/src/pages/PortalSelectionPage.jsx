import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Shield,
  UserCheck,
} from 'lucide-react';
import '../styles/portal.css';

/**
 * Allows users to select between the Citizen Portal and Organisation Command Centre.
 */
function PortalSelectionPage() {
  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <div className="container portal-topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <Shield size={18} strokeWidth={2.2} />
            </span>
            <span>RESQ-SYNC</span>
          </Link>

          <Link to="/" className="portal-back-link">
            <ArrowLeft size={16} />
            <span>Back to Landing Page</span>
          </Link>
        </div>
      </header>

      <main className="portal-main">
        <div className="portal-selection-wrap">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
            <div className="section-eyebrow">Portal Access</div>
            <h1 className="section-title">Select Your RESQ-SYNC Portal</h1>
            <p className="section-subtitle">
              Choose the Citizen Portal for public safety alerts and assistance
              requests, or the Organisation Portal for emergency command and
              multi-agency operations.
            </p>
          </div>

          <div className="portal-selection-grid">
            <section className="portal-select-card">
              <div>
                <div className="portal-badge">
                  <UserCheck size={15} />
                  <span>Public & Community</span>
                </div>
                <h2 className="portal-title">Citizen Portal</h2>
                <p className="portal-subtitle">
                  View active disaster alerts, report emergencies with GPS
                  coordinates, request relief assistance, and track response
                  progress through an 8-stage timeline.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <Link to="/citizen-login" className="btn btn-primary">
                  <span>Citizen Login</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/citizen-register" className="btn btn-outline">
                  <span>Register as Citizen</span>
                </Link>
              </div>
            </section>

            <section className="portal-select-card">
              <div>
                <div className="portal-badge portal-badge--org">
                  <Building2 size={15} />
                  <span>Agencies & Command</span>
                </div>
                <h2 className="portal-title">Organisation Portal</h2>
                <p className="portal-subtitle">
                  Monitor incidents, verify citizen reports, manage emergency
                  resources, run 8-factor reachability analysis, and coordinate
                  multi-agency tasks.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <Link to="/organisation-login" className="btn btn-navy">
                  <span>Organisation Login</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/organisation-register" className="btn btn-outline">
                  <span>Register Organisation</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default PortalSelectionPage;
