import { Check } from 'lucide-react';

/**
 * Renders the 8-stage assistance tracking timeline.
 */
function Timeline({ stages, currentStageIndex }) {
  return (
    <div className="timeline-list">
      {stages.map((label, index) => {
        const isDone = index < currentStageIndex;
        const isCurrent = index === currentStageIndex;
        const stateClass = isDone
          ? 'timeline-step--done'
          : isCurrent
            ? 'timeline-step--current'
            : '';

        return (
          <div key={label} className={`timeline-step ${stateClass}`}>
            <span className="timeline-dot">
              {isDone ? <Check size={14} /> : index + 1}
            </span>
            <div>
              <div
                style={{
                  fontWeight: isCurrent || isDone ? 700 : 500,
                  fontSize: '0.92rem',
                  color: 'var(--navy-dark)',
                }}
              >
                {label}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                {isDone
                  ? 'Completed'
                  : isCurrent
                    ? 'Current Stage'
                    : 'Pending'}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Timeline;
