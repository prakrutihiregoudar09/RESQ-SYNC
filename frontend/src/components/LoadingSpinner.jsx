import { Loader2 } from 'lucide-react';

/**
 * Simple loading indicator for form submissions and async transitions.
 */
function LoadingSpinner({ label = 'Processing...' }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '0.9rem',
        color: 'var(--slate-600)',
      }}
      role="status"
    >
      <Loader2 size={17} className="spin-icon" />
      <span>{label}</span>
    </span>
  );
}

export default LoadingSpinner;
