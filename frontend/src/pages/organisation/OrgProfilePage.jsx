import { useState } from 'react';
import { AlertCircle, Award, CheckCircle2 } from 'lucide-react';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/useAuth';
import { validatePhone, validateRequired } from '../../utils/validation';

/**
 * Organisation Profile page connected to AuthContext and PUT /api/auth/profile.
 */
function OrgProfilePage() {
  const { user, organisation, updateProfile } = useAuth();
  const [accountForm, setAccountForm] = useState({
    fullName: user?.fullName || '',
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
    setAccountForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
    setSavedNotice('');
  }

  async function handleSave(event) {
    event.preventDefault();
    const nextErrors = {
      fullName: validateRequired(accountForm.fullName, 'Contact name'),
      phone: validatePhone(accountForm.phone),
      address: validateRequired(accountForm.address, 'Address'),
      district: validateRequired(accountForm.district, 'District'),
      state: validateRequired(accountForm.state, 'State'),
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
        fullName: accountForm.fullName.trim(),
        phone: accountForm.phone.trim(),
        address: accountForm.address.trim(),
        district: accountForm.district.trim(),
        state: accountForm.state.trim(),
      });
      setSavedNotice('Organisation account details saved in MySQL.');
    } catch (error) {
      setApiError(error.message || 'Unable to update organisation profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Organisation Registration Details</h2>
            <p className="panel-subtitle">
              Verified agency record stored in MySQL.
            </p>
          </div>
          <span className="badge badge--low">
            <Award size={14} />
            <span>{organisation?.operationalStatus || 'Active'}</span>
          </span>
        </div>

        <div className="form-grid-2" style={{ fontSize: '0.92rem' }}>
          <div>
            <strong>Organisation Name:</strong>{' '}
            {organisation?.organisationName || 'N/A'}
          </div>
          <div>
            <strong>Organisation Type:</strong>{' '}
            {organisation?.organisationType || 'N/A'}
          </div>
          <div>
            <strong>Registration ID:</strong>{' '}
            {organisation?.registrationId || 'N/A'}
          </div>
          <div>
            <strong>Official Email:</strong>{' '}
            {organisation?.officialEmail || user?.email}
          </div>
          <div className="form-field--full">
            <strong>Accreditation:</strong>{' '}
            {organisation?.accreditationDetails || 'Standard Registration'}
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <h3 className="panel-title">Update Contact & Location Details</h3>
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
              label="Account Display Name"
              value={accountForm.fullName}
              onChange={handleChange}
              error={errors.fullName}
              required
            />
            <FormInput
              name="phone"
              type="tel"
              label="Contact Number"
              value={accountForm.phone}
              onChange={handleChange}
              error={errors.phone}
              required
            />
            <FormInput
              name="address"
              label="Command Address"
              value={accountForm.address}
              onChange={handleChange}
              error={errors.address}
              required
            />
            <FormInput
              name="district"
              label="Operational District"
              value={accountForm.district}
              onChange={handleChange}
              error={errors.district}
              required
            />
            <FormInput
              name="state"
              label="State"
              value={accountForm.state}
              onChange={handleChange}
              error={errors.state}
              required
            />
          </div>

          <div>
            <button type="submit" className="btn btn-navy" disabled={saving}>
              {saving ? (
                <LoadingSpinner label="Saving..." />
              ) : (
                'Save Organisation Contact'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default OrgProfilePage;
