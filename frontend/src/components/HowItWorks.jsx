import { CheckCircle2, Radio, ShieldCheck } from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/landingData';

const STEP_ICONS = {
  Radio,
  ShieldCheck,
  CheckCircle2,
};

/**
 * Three-stage operational workflow overview.
 */
function HowItWorks() {
  return (
    <section id="how-it-works" className="workflow-section">
      <div className="container">
        <div className="section-header section-header--center">
          <div className="section-eyebrow">How It Works</div>
          <h2 className="section-title">
            A Structured Three-Stage Response Workflow
          </h2>
          <p className="section-subtitle">
            From initial hazard detection to verified field resolution,
            RESQ-SYNC keeps every stakeholder aligned at each phase.
          </p>
        </div>

        <div className="workflow-grid">
          {WORKFLOW_STEPS.map((item) => {
            const IconComponent = STEP_ICONS[item.icon];
            return (
              <article key={item.step} className="workflow-card">
                <div className="workflow-step-top">
                  <span className="workflow-step-num">STAGE {item.step}</span>
                  <IconComponent size={22} className="workflow-step-icon" />
                </div>
                <h3 className="workflow-step-title">{item.title}</h3>
                <p className="workflow-step-desc">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
