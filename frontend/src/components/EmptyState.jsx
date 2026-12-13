import { Inbox } from 'lucide-react';

/**
 * Friendly empty-state message when filtered lists or tables have no matching items.
 */
function EmptyState({
  title = 'No records found',
  description = 'Try adjusting your filters or check back later.',
  icon: Icon = Inbox,
}) {
  return (
    <div
      style={{
        padding: '36px 20px',
        textAlign: 'center',
        border: '1px dashed var(--grey-300)',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--grey-50)',
      }}
    >
      <div
        style={{
          width: '44px',
          height: '44px',
          margin: '0 auto 12px',
          borderRadius: '50%',
          backgroundColor: 'var(--white)',
          border: '1px solid var(--grey-200)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--slate-500)',
        }}
      >
        <Icon size={20} />
      </div>
      <h4 style={{ color: 'var(--navy-dark)', marginBottom: '6px' }}>{title}</h4>
      <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem' }}>
        {description}
      </p>
    </div>
  );
}

export default EmptyState;
