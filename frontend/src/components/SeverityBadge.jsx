/**
 * Displays a colour-coded severity pill (Critical, High, Medium, Low).
 */
function SeverityBadge({ severity }) {
  const level = (severity || 'Low').toLowerCase();
  let variantClass = 'badge--low';

  if (level === 'critical') variantClass = 'badge--critical';
  else if (level === 'high') variantClass = 'badge--high';
  else if (level === 'medium') variantClass = 'badge--medium';

  return <span className={`badge ${variantClass}`}>{severity}</span>;
}

export default SeverityBadge;
