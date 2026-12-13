import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import FormInput from '../../components/FormInput';

/**
 * Citizen Settings page for profile, language, notification, and privacy preferences.
 */
function CitizenSettingsPage() {
  const [settings, setSettings] = useState({
    displayUnit: 'Metric (km)',
    language: 'English',
    smsAlerts: true,
    pushAlerts: true,
    sharePreciseGps: true,
    publicProfileHidden: true,
  });
  const [saved, setSaved] = useState(false);

  function handleToggle(key) {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  }

  function handleSelect(event) {
    const { name, value } = event.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  }

  function handleSave(event) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Citizen Settings</h2>
          <p className="panel-subtitle">
            Configure profile display, language, alert delivery, and privacy
            preferences.
          </p>
        </div>
      </div>

      {saved && (
        <div className="portal-success-box" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="#168B80" />
            <span>
              Preferences updated in frontend preview state (backend persistence
              not yet connected).
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'grid', gap: '20px' }}>
        <div className="form-grid-2">
          <FormInput
            name="language"
            type="select"
            label="Language Preference"
            value={settings.language}
            onChange={handleSelect}
            options={['English', 'Hindi', 'Malayalam', 'Tamil']}
          />
          <FormInput
            name="displayUnit"
            type="select"
            label="Profile Distance Preference"
            value={settings.displayUnit}
            onChange={handleSelect}
            options={['Metric (km)', 'Imperial (miles)']}
          />
        </div>

        <div className="grid-2">
          <div className="panel-card" style={{ backgroundColor: 'var(--bg-light)' }}>
            <h3 className="panel-title" style={{ marginBottom: '12px' }}>
              Notification Preferences
            </h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <input
                type="checkbox"
                checked={settings.smsAlerts}
                onChange={() => handleToggle('smsAlerts')}
              />
              <span>Receive SMS emergency hazard advisories</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={settings.pushAlerts}
                onChange={() => handleToggle('pushAlerts')}
              />
              <span>Live browser notifications for request updates</span>
            </label>
          </div>

          <div className="panel-card" style={{ backgroundColor: 'var(--bg-light)' }}>
            <h3 className="panel-title" style={{ marginBottom: '12px' }}>
              Privacy Settings
            </h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <input
                type="checkbox"
                checked={settings.sharePreciseGps}
                onChange={() => handleToggle('sharePreciseGps')}
              />
              <span>Share exact GPS location during SOS reports</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={settings.publicProfileHidden}
                onChange={() => handleToggle('publicProfileHidden')}
              />
              <span>Restrict personal contact details to verified agencies</span>
            </label>
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary">
            Save Preferences (Preview)
          </button>
        </div>
      </form>
    </div>
  );
}

export default CitizenSettingsPage;
