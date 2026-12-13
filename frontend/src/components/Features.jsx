import {
  Activity,
  AlertTriangle,
  BarChart3,
  BellRing,
  Network,
  PackageCheck,
  Route,
  Siren,
} from 'lucide-react';
import { KEY_FEATURES } from '../data/landingData';

const FEATURE_ICONS = {
  AlertTriangle,
  Siren,
  Activity,
  Network,
  PackageCheck,
  Route,
  BellRing,
  BarChart3,
};

/**
 * Key platform capabilities displayed as a responsive 8-card grid.
 */
function Features() {
  return (
    <section id="features" className="features-section">
      <div className="container">
        <div className="section-header section-header--center">
          <div className="section-eyebrow">Platform Capabilities</div>
          <h2 className="section-title">
            Operational Tools for Preparedness, Response, and Recovery
          </h2>
          <p className="section-subtitle">
            Purpose-built modules connecting public safety reporting with
            agency dispatch, route intelligence, and real-time analytics.
          </p>
        </div>

        <div className="features-grid">
          {KEY_FEATURES.map((feature) => {
            const IconComponent = FEATURE_ICONS[feature.icon];
            return (
              <article key={feature.id} className="feature-card">
                <div
                  className={`feature-icon-wrap ${
                    feature.alertAccent ? 'feature-icon-wrap--alert' : ''
                  }`}
                >
                  <IconComponent size={21} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Features;
