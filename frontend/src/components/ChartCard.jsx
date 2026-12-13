/**
 * Consistent wrapper card for Recharts visualizations.
 */
function ChartCard({ title, subtitle, children }) {
  return (
    <div className="panel-card">
      <div className="panel-header" style={{ marginBottom: '12px' }}>
        <div>
          <h3 className="panel-title">{title}</h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>
      </div>
      <div style={{ width: '100%', height: 270 }}>{children}</div>
    </div>
  );
}

export default ChartCard;
