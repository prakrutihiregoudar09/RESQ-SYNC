/**
 * Summary KPI card used across Citizen and Organisation dashboards.
 */
function StatCard({ label, value, subtext, icon: Icon, tone = 'navy' }) {
  const toneClass =
    tone === 'teal'
      ? 'stat-icon--teal'
      : tone === 'red'
        ? 'stat-icon--red'
        : tone === 'amber'
          ? 'stat-icon--amber'
          : '';

  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {subtext && <div className="stat-subtext">{subtext}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon ${toneClass}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}

export default StatCard;
