import { Calendar, MapPin } from 'lucide-react';
import SeverityBadge from './SeverityBadge';

/**
 * Reusable disaster advisory card backed by verified/critical incident records.
 */
function AlertCard({ alert }) {
  const category = alert.category || alert.disasterType || 'General';
  const title = alert.title || `${category} Advisory · ${alert.location}`;
  const issued = alert.issuedDate || alert.reportedDate;
  const dateText = issued ? new Date(issued).toLocaleString() : 'Recent';

  return (
    <article
      style={{
        backgroundColor: 'var(--white)',
        border: '1px solid var(--grey-200)',
        borderLeft:
          alert.severity === 'Critical'
            ? '4px solid var(--emergency-red)'
            : alert.severity === 'High'
              ? '4px solid var(--amber)'
              : '4px solid var(--teal)',
        borderRadius: 'var(--radius-md)',
        padding: '18px',
        display: 'grid',
        gap: '10px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span className="badge badge--neutral">{category}</span>
          {alert.isDemo && <span className="badge badge--high">Demo Data</span>}
        </div>
        <SeverityBadge severity={alert.severity} />
      </div>

      <h3 style={{ fontSize: '1rem', color: 'var(--navy-dark)' }}>{title}</h3>
      <p style={{ fontSize: '0.89rem', color: 'var(--slate-600)' }}>
        {alert.description}
      </p>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          fontSize: '0.8rem',
          color: 'var(--slate-500)',
          paddingTop: '4px',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <MapPin size={14} />
          {alert.location}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <Calendar size={14} />
          {dateText}
        </span>
      </div>
    </article>
  );
}

export default AlertCard;
