import { Compass, RadioTower, ShieldCheck } from 'lucide-react';
import { ABOUT_PILLARS } from '../data/landingData';

const PILLAR_ICONS = {
  'citizen-visibility': RadioTower,
  'unified-dispatch': ShieldCheck,
  'resilient-coordination': Compass,
};

/**
 * About section explaining platform purpose and cross-agency emergency coordination.
 */
function About() {
  return (
    <section id="about" className="about-section">
      <div className="container about-grid">
        <div className="about-copy">
          <div className="section-eyebrow">About RESQ-SYNC</div>
          <h2 className="section-title">
            Built for High-Clarity Coordination When Every Minute Counts
          </h2>
          <p>
            During natural disasters and civil emergencies, fragmented
            communication between affected citizens, field responders, and
            command centres slows down critical relief efforts.
          </p>
          <p>
            RESQ-SYNC unifies citizen SOS intake, early hazard warnings,
            reachability analysis, and multi-agency resource tracking in one
            reliable operations platform—so decision-makers and communities act
            on the same verified picture.
          </p>
        </div>

        <div className="about-pillars">
          {ABOUT_PILLARS.map((pillar) => {
            const IconComponent = PILLAR_ICONS[pillar.id];
            return (
              <div key={pillar.id} className="about-pillar-card">
                <div className="about-pillar-icon">
                  <IconComponent size={20} />
                </div>
                <div>
                  <h3 className="about-pillar-title">{pillar.title}</h3>
                  <p className="about-pillar-desc">{pillar.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default About;
