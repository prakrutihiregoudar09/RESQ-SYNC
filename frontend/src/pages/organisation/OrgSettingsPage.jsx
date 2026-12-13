import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import FormInput from '../../components/FormInput';

/**
 * Organisation Settings page covering agency preferences, notifications,
 * operational rules, and profile visibility.
 */
function OrgSettingsPage() {
  const [settings, setSettings] = useState({
    defaultPriorityThreshold: 'High',
    autoHighlightLowStock: true,
    criticalSoundAlert: true,
    coordinationAlerts: true,
    shareResourceCounts: true,
    operationalShiftMode: '24/7 Command Rotation',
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
          <h2 className="panel-title">Command Centre Settings</h2>
          <p className="panel-subtitle">
            Manage organisation preferences, notification alerts, operational
            defaults, and profile visibility.
          </p>
        </div>
      </div>

      {saved && (
        <div className="portal-success-box" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="#168B80" />
            <span>
              Organisation settings updated in frontend preview state.
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'grid', gap: '20px' }}>
        <div className="form-grid-2">
          <FormInput
            name="defaultPriorityThreshold"
            type="select"
            label="Organisation Escalation Threshold"
            value={settings.defaultPriorityThreshold}
            onChange={handleSelect}
            options={['Critical', 'High', 'Medium']}
          />
          <FormInput
            name="operationalShiftMode"
            type="select"
            label="Operational Schedule"
            value={settings.operationalShiftMode}
            onChange={handleSelect}
            options={['24/7 Command Rotation', 'Daylight Active + Night Standby']}
          />
        </div>

        <div className="grid-2">
          <div className="panel-card" style={{ backgroundColor: 'var(--bg-light)' }}>
            <h3 className="panel-title" style={{ marginBottom: '12px' }}>
              Notification Settings
            </h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <input
                type="checkbox"
                checked={settings.criticalSoundAlert}
                onChange={() => handleToggle('criticalSoundAlert')}
              />
              <span>Highlight critical SOS alerts on Command Dashboard</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={settings.coordinationAlerts}
                onChange={() => handleToggle('coordinationAlerts')}
              />
              <span>Notify on inter-agency task assignments</span>
            </label>
          </div>

          <div className="panel-card" style={{ backgroundColor: 'var(--bg-light)' }}>
            <h3 className="panel-title" style={{ marginBottom: '12px' }}>
              Operational & Profile Settings
            </h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <input
                type="checkbox"
                checked={settings.autoHighlightLowStock}
                onChange={() => handleToggle('autoHighlightLowStock')}
              />
              <span>Automatically flag low-stock inventory warnings</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="checkbox"
                checked={settings.shareResourceCounts}
                onChange={() => handleToggle('shareResourceCounts')}
              />
              <span>Share resource counts with partner response agencies</span>
            </label>
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-navy">
            Save Command Settings (Preview)
          </button>
        </div>
      </form>
    </div>
  );
}

export default OrgSettingsPage;
