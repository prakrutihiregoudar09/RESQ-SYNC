import { useEffect, useState } from 'react';
import AlertCard from '../../components/AlertCard';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../services/api';

const CATEGORIES = ['All', 'Floods', 'Cyclones', 'Landslides', 'Fire', 'Earthquakes'];

/**
 * Displays disaster incident advisories loaded from GET /api/incidents.
 */
function CitizenAlertsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadIncidents() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/incidents');
        setIncidents(
          (data.incidents || []).filter((item) => item.currentStatus !== 'Rejected'),
        );
      } catch (err) {
        setError(err.message || 'Failed to load disaster alerts.');
      } finally {
        setLoading(false);
      }
    }
    loadIncidents();
  }, []);

  const filteredAlerts =
    selectedCategory === 'All'
      ? incidents
      : incidents.filter(
          (item) =>
            item.disasterType?.toLowerCase() === selectedCategory.toLowerCase(),
        );

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Disaster Alerts</h2>
            <p className="panel-subtitle">
              Incident advisories loaded from backend records (seeded sample
              records are marked Demo Data).
            </p>
          </div>
        </div>

        <div className="filter-bar" role="group" aria-label="Filter alerts by category">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`filter-pill ${
                selectedCategory === category ? 'filter-pill--active' : ''
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="panel-card" style={{ color: 'var(--emergency-red)' }} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="panel-card">
          <LoadingSpinner label="Loading disaster alerts..." />
        </div>
      ) : filteredAlerts.length === 0 ? (
        <EmptyState
          title={`No ${selectedCategory} alerts found`}
          description="Select another category or check back when new incidents are reported."
        />
      ) : (
        <div className="grid-2">
          {filteredAlerts.map((alert) => (
            <AlertCard key={alert._id} alert={alert} />
          ))}
        </div>
      )}
    </div>
  );
}

export default CitizenAlertsPage;
