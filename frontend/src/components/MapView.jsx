import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const SEVERITY_COLOR = {
  Critical: '#C83D43',
  High: '#E6A23C',
  Medium: '#123B5D',
  Low: '#168B80',
};

function getValidCoords(incident) {
  const rawLat = incident.latitude ?? incident.coords?.[0];
  const rawLng = incident.longitude ?? incident.coords?.[1];
  const lat = Number(rawLat);
  const lng = Number(rawLng);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  return [lat, lng];
}

/**
 * Interactive Leaflet disaster map displaying incidents with valid backend coordinates.
 */
function MapView({
  incidents = [],
  center = null,
  zoom = 9,
  height = 360,
}) {
  const validIncidents = incidents
    .map((incident) => ({
      incident,
      coords: getValidCoords(incident),
    }))
    .filter((entry) => entry.coords !== null);

  const mapCenter =
    center && Number.isFinite(center[0]) && Number.isFinite(center[1])
      ? center
      : validIncidents[0]?.coords || [10.01, 76.45];

  return (
    <div className="map-wrapper">
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ width: '100%', height: `${height}px` }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validIncidents.map(({ incident, coords }) => {
          const color = SEVERITY_COLOR[incident.severity] || '#123B5D';
          const displayId = incident.incidentId || incident.id;
          const displayStatus = incident.currentStatus || incident.status;

          return (
            <CircleMarker
              key={incident._id || displayId}
              center={coords}
              radius={10}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.78,
                weight: 2,
              }}
            >
              <Popup>
                <div style={{ minWidth: '185px', fontSize: '0.85rem' }}>
                  <strong>
                    {displayId} &middot; {incident.disasterType}
                  </strong>
                  {incident.isDemo && (
                    <div style={{ color: '#9a6510', fontWeight: 600 }}>
                      Demonstration Record
                    </div>
                  )}
                  <div>Severity: {incident.severity}</div>
                  <div>Location: {incident.location}</div>
                  <div>Status: {displayStatus}</div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      <div className="map-legend">
        <span className="map-legend-item">
          <span className="legend-dot" style={{ backgroundColor: '#C83D43' }} />
          Critical Incident
        </span>
        <span className="map-legend-item">
          <span className="legend-dot" style={{ backgroundColor: '#E6A23C' }} />
          High Severity
        </span>
        <span className="map-legend-item">
          <span className="legend-dot" style={{ backgroundColor: '#123B5D' }} />
          Medium Severity
        </span>
        <span className="map-legend-item">
          <span className="legend-dot" style={{ backgroundColor: '#168B80' }} />
          Low Severity
        </span>
      </div>
    </div>
  );
}

export default MapView;
