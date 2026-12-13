import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/useAuth';
import { validatePhone, validateRequired } from '../../utils/validation';

/**
 * Citizen Profile editing page connected to PUT /api/auth/profile.
 */
function CitizenProfilePage() {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    district: user?.district || '',
    state: user?.state || '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
    setSavedNotice('');
  }

  async function handleSave(event) {
    event.preventDefault();
    const nextErrors = {
      fullName: validateRequired(profile.fullName, 'Full name'),
      phone: validatePhone(profile.phone),
      address: validateRequired(profile.address, 'Address'),
      district: validateRequired(profile.district, 'District'),
      state: validateRequired(profile.state, 'State'),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setApiError('');
    setSavedNotice('');
    try {
      await updateProfile({
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        district: profile.district.trim(),
        state: profile.state.trim(),
      });
      setSavedNotice('Your profile has been updated in MySQL.');
    } catch (error) {
      setApiError(error.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Citizen Profile</h2>
          <p className="panel-subtitle">
            View and update your account details stored in the backend.
          </p>
        </div>
      </div>

      {apiError && (
        <div
          className="portal-notice"
          style={{
            backgroundColor: 'var(--alert-red-soft)',
            borderColor: 'var(--alert-red-border)',
            color: 'var(--emergency-red)',
          }}
          role="alert"
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{apiError}</span>
        </div>
      )}

      {savedNotice && (
        <div className="portal-success-box" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="#168B80" />
            <span>{savedNotice}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} noValidate style={{ display: 'grid', gap: '16px' }}>
        <div className="form-grid-2">
          <FormInput
            name="fullName"
            label="Full Name"
            value={profile.fullName}
            onChange={handleChange}
            error={errors.fullName}
            required
          />
          <FormInput
            name="email"
            type="email"
            label="Email Address (Read-Only)"
            value={profile.email}
            onChange={handleChange}
            disabled
          />
          <FormInput
            name="phone"
            type="tel"
            label="Phone Number"
            value={profile.phone}
            onChange={handleChange}
            error={errors.phone}
            required
          />
          <FormInput
            name="address"
            label="Residential Address"
            value={profile.address}
            onChange={handleChange}
            error={errors.address}
            required
          />
          <FormInput
            name="district"
            label="District"
            value={profile.district}
            onChange={handleChange}
            error={errors.district}
            required
          />
          <FormInput
            name="state"
            label="State"
            value={profile.state}
            onChange={handleChange}
            error={errors.state}
            required
          />
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <LoadingSpinner label="Saving..." /> : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CitizenProfilePage;
