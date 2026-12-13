/**
 * Displays an operational status pill for incidents, requests, resources, or teams.
 */
function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  let variantClass = 'badge--neutral';

  if (
    normalized.includes('completed') ||
    normalized.includes('resolved') ||
    normalized.includes('available') ||
    normalized.includes('active') ||
    normalized.includes('verified')
  ) {
    variantClass = 'badge--success';
  } else if (
    normalized.includes('critical') ||
    normalized.includes('rejected') ||
    normalized.includes('low stock')
  ) {
    variantClass = 'badge--critical';
  } else if (
    normalized.includes('pending') ||
    normalized.includes('busy') ||
    normalized.includes('deployed')
  ) {
    variantClass = 'badge--high';
  } else if (
    normalized.includes('progress') ||
    normalized.includes('assigned') ||
    normalized.includes('dispatched')
  ) {
    variantClass = 'badge--medium';
  }

  return <span className={`badge ${variantClass}`}>{status}</span>;
}

export default StatusBadge;
