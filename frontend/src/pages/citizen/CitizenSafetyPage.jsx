import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { SAFETY_GUIDELINES } from '../../data/demoData';

const DISASTER_TOPICS = Object.keys(SAFETY_GUIDELINES);

/**
 * Preparedness guidelines organized by disaster type and Before / During / After phases.
 */
function CitizenSafetyPage() {
  const [activeTopic, setActiveTopic] = useState(DISASTER_TOPICS[0]);
  const guide = SAFETY_GUIDELINES[activeTopic];

  const phases = [
    { key: 'before', title: 'Before the Emergency', items: guide.before },
    { key: 'during', title: 'During the Emergency', items: guide.during },
    { key: 'after', title: 'After the Emergency', items: guide.after },
  ];

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Disaster Safety Guidelines</h2>
            <p className="panel-subtitle">
              Select a hazard category to review Before, During, and After
              preparedness steps.
            </p>
          </div>
        </div>

        <div className="filter-bar">
          {DISASTER_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setActiveTopic(topic)}
              className={`filter-pill ${
                activeTopic === topic ? 'filter-pill--active' : ''
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {phases.map((phase) => (
          <section key={phase.key} className="panel-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
              }}
            >
              <ShieldCheck size={19} color="#168B80" />
              <h3 className="panel-title">{phase.title}</h3>
            </div>
            <ul style={{ display: 'grid', gap: '10px', fontSize: '0.9rem', color: 'var(--slate-700)' }}>
              {phase.items.map((tip, idx) => (
                <li
                  key={idx}
                  style={{
                    padding: '10px 12px',
                    backgroundColor: 'var(--bg-light)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--grey-200)',
                  }}
                >
                  {tip}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export default CitizenSafetyPage;
