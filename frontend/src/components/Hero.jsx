import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Radio,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

/**
 * Hero section with primary calls to action and a command-centre operational visual.
 */
function Hero() {
  const navigate = useNavigate();

  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-alert-tag">
            <span className="hero-alert-dot" aria-hidden="true" />
            <span>Unified Emergency Coordination Platform</span>
          </div>

          <h1 className="hero-title">
            Smarter Disaster Response. Stronger Communities.
          </h1>

          <p className="hero-description">
            An integrated disaster management platform connecting citizens,
            emergency organisations and response teams for faster, coordinated
            disaster relief.
          </p>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/citizen-login')}
            >
              <UserCheck size={18} />
              <span>Citizen Portal</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="btn btn-secondary-dark"
              onClick={() => navigate('/organisation-login')}
            >
              <Building2 size={18} />
              <span>Organisation Portal</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="hero-meta-strip">
            <div>
              <span className="hero-meta-label">Architecture</span>
              <span className="hero-meta-value">Multi-Agency Sync</span>
            </div>
            <div>
              <span className="hero-meta-label">Telemetry</span>
              <span className="hero-meta-value">Live Socket Channels</span>
            </div>
            <div>
              <span className="hero-meta-label">Access Model</span>
              <span className="hero-meta-value">Citizen & Command</span>
            </div>
          </div>
        </div>

        <div
          className="command-panel"
          aria-label="RESQ-SYNC Emergency Command Centre Visual"
        >
          <div className="command-panel-header">
            <div className="command-panel-title">
              <Radio size={16} color="#22d3ee" />
              <span>Command Operations Overview</span>
            </div>
            <span className="command-status-pill">SECTOR GRID · READY</span>
          </div>

          <div className="command-panel-body">
            <div className="command-map-box">
              <svg
                className="command-map-svg"
                viewBox="0 0 480 220"
                role="img"
                aria-label="Emergency response sector map diagram"
              >
                <defs>
                  <pattern
                    id="sector-grid"
                    width="30"
                    height="30"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 30 0 L 0 0 0 30"
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.14)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>

                <rect width="480" height="220" rx="6" fill="#071020" />
                <rect width="480" height="220" rx="6" fill="url(#sector-grid)" />

                {/* Response corridors */}
                <path
                  d="M 75 165 L 185 110 L 315 130 L 410 65"
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <path
                  d="M 185 110 L 250 48"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2"
                />
                <path
                  d="M 185 110 L 115 55"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.45)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />

                {/* Central Command Hub */}
                <circle
                  cx="185"
                  cy="110"
                  r="22"
                  fill="rgba(6, 182, 212, 0.12)"
                  stroke="rgba(34, 211, 238, 0.45)"
                  strokeWidth="1.5"
                />
                <circle cx="185" cy="110" r="7" fill="#22d3ee" />
                <text
                  x="198"
                  y="102"
                  fill="#e2e8f0"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  CMD-HUB-01
                </text>

                {/* Alert Zone Node (Subtle Red) */}
                <circle
                  cx="315"
                  cy="130"
                  r="24"
                  fill="rgba(220, 38, 38, 0.14)"
                  stroke="rgba(220, 38, 38, 0.55)"
                  strokeWidth="1.5"
                />
                <circle cx="315" cy="130" r="6" fill="#dc2626" />
                <text
                  x="328"
                  y="150"
                  fill="#fca5a5"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  ALERT ZONE B4
                </text>

                {/* Field Response Units */}
                <rect
                  x="67"
                  y="157"
                  width="16"
                  height="16"
                  rx="3"
                  fill="#0d9488"
                />
                <text
                  x="50"
                  y="189"
                  fill="#94a3b8"
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  UNIT-A2
                </text>

                <rect
                  x="242"
                  y="40"
                  width="16"
                  height="16"
                  rx="3"
                  fill="#0d9488"
                />
                <text
                  x="265"
                  y="51"
                  fill="#94a3b8"
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  MED-04
                </text>

                <rect
                  x="402"
                  y="57"
                  width="16"
                  height="16"
                  rx="3"
                  fill="#0d9488"
                />
                <text
                  x="382"
                  y="48"
                  fill="#94a3b8"
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  SHELTER-09
                </text>
              </svg>
            </div>

            <div className="command-metrics-row">
              <div className="command-metric-card">
                <span className="command-metric-label">Alert Priority</span>
                <span className="command-metric-val command-metric-val--alert">
                  LEVEL 2
                </span>
              </div>
              <div className="command-metric-card">
                <span className="command-metric-label">Corridor Status</span>
                <span className="command-metric-val command-metric-val--teal">
                  CLEAR
                </span>
              </div>
              <div className="command-metric-card">
                <span className="command-metric-label">Agency Sync</span>
                <span className="command-metric-val">ACTIVE</span>
              </div>
            </div>

            <div className="command-feed">
              <div className="command-feed-row">
                <span className="command-feed-left">
                  <AlertCircle size={15} color="#f87171" />
                  <span>Zone B4 · Citizen SOS Triage & Route Check</span>
                </span>
                <span className="command-badge command-badge--alert">
                  ALERT
                </span>
              </div>
              <div className="command-feed-row">
                <span className="command-feed-left">
                  <ShieldCheck size={15} color="#22d3ee" />
                  <span>Multi-Agency Dispatch & Shelter Allocation</span>
                </span>
                <span className="command-badge command-badge--teal">
                  SYNCED
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
