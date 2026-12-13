import { MapPin, Users } from 'lucide-react';
import SeverityBadge from './SeverityBadge';
import StatusBadge from './StatusBadge';

/**
 * Compact card displaying a disaster incident from backend API data.
 */
function IncidentCard({ incident, actionSlot }) {
  const displayId = incident.incidentId || incident.id;
  const displayStatus = incident.currentStatus || incident.status;

  return (
    <article
      style={{
        backgroundColor: 'var(--white)',
        border: '1px solid var(--grey-200)',
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        display: 'grid',
        gap: '10px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <strong style={{ fontSize: '0.9rem', color: 'var(--navy-primary)' }}>
          {displayId} &middot; {incident.disasterType}
        </strong>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {incident.isDemo && <span className="badge badge--high">Demo</span>}
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={displayStatus} />
        </div>
      </div>

      <p style={{ fontSize: '0.88rem', color: 'var(--slate-700)' }}>
        {incident.description}
      </p>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '10px',
          fontSize: '0.8rem',
          color: 'var(--slate-500)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <MapPin size={14} />
          {incident.location} ({incident.district})
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <Users size={14} />
          {incident.peopleAffected} affected
        </span>
      </div>

      {actionSlot && <div style={{ paddingTop: '6px' }}>{actionSlot}</div>}
    </article>
  );
}

export default IncidentCard;
