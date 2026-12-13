import { useEffect, useState } from 'react';
import MapView from '../../components/MapView';
import IncidentCard from '../../components/IncidentCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { apiRequest } from '../../services/api';

/**
 * Citizen Disaster Map connected to GET /api/incidents and severity endpoint.
 */
function CitizenMapPage() {
  const [severityFilter, setSeverityFilter] = useState('All');
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadMapIncidents() {
      setLoading(true);
      setError('');
      try {
        const endpoint =
          severityFilter === 'All'
            ? '/incidents'
            : `/incidents/severity/${severityFilter}`;
        const data = await apiRequest(endpoint);
        setIncidents(data.incidents || []);
      } catch (err) {
        setError(err.message || 'Unable to load map incidents.');
      } finally {
        setLoading(false);
      }
    }
    loadMapIncidents();
  }, [severityFilter]);

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Interactive Disaster Map</h2>
            <p className="panel-subtitle">
              Displaying incident coordinates stored in MySQL. Click any
              marker to view severity and status.
            </p>
          </div>

          <div className="filter-bar">
            {['All', 'Critical', 'High', 'Medium', 'Low'].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSeverityFilter(level)}
                className={`filter-pill ${
                  severityFilter === level ? 'filter-pill--active' : ''
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div style={{ color: 'var(--emergency-red)', marginBottom: '12px' }} role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading map markers..." />
        ) : (
          <MapView incidents={incidents} height={440} />
        )}
      </div>

      {!loading && incidents.length === 0 ? (
        <EmptyState title="No incidents match this severity filter" />
      ) : (
        <div className="grid-3">
          {incidents.map((incident) => (
            <IncidentCard key={incident._id} incident={incident} />
          ))}
        </div>
      )}
    </div>
  );
}

export default CitizenMapPage;
