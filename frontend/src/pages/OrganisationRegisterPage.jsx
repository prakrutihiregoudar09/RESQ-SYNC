import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Building2, Shield } from 'lucide-react';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/useAuth';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhone,
  validateRequired,
} from '../utils/validation';
import '../styles/portal.css';

const ORGANISATION_TYPES = [
  'Disaster Response Force',
  'Emergency Medical Services',
  'Fire & Rescue Department',
  'Municipal Civil Defence',
  'Humanitarian Relief NGO',
];

const INITIAL_ORG_FORM = {
  organisationName: '',
  organisationType: ORGANISATION_TYPES[0],
  officialEmail: '',
  contactNumber: '',
  registrationId: '',
  address: '',
  district: '',
  state: '',
  password: '',
  confirmPassword: '',
};

/**
 * Organisation Registration page connected to POST /api/auth/organisation/register.
 */
function OrganisationRegisterPage() {
  const [formData, setFormData] = useState(INITIAL_ORG_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { isAuthenticated, role, registerOrganisation } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated && role === 'organisation') {
    return <Navigate to="/organisation/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      organisationName: validateRequired(
        formData.organisationName,
        'Organisation name',
      ),
      organisationType: validateRequired(
        formData.organisationType,
        'Organisation type',
      ),
      officialEmail: validateEmail(formData.officialEmail),
      contactNumber: validatePhone(formData.contactNumber),
      registrationId: validateRequired(
        formData.registrationId,
        'Registration ID',
      ),
      address: validateRequired(formData.address, 'Address'),
      district: validateRequired(formData.district, 'District'),
      state: validateRequired(formData.state, 'State'),
      password: validatePassword(formData.password),
      confirmPassword: validatePasswordConfirmation(
        formData.password,
        formData.confirmPassword,
      ),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    setApiError('');
    try {
      await registerOrganisation({
        organisationName: formData.organisationName.trim(),
        organisationType: formData.organisationType,
        officialEmail: formData.officialEmail.trim(),
        contactNumber: formData.contactNumber.trim(),
        registrationId: formData.registrationId.trim(),
        address: formData.address.trim(),
        district: formData.district.trim(),
        state: formData.state.trim(),
        password: formData.password,
      });
      navigate('/organisation/dashboard');
    } catch (error) {
      setApiError(
        error.message || 'Organisation registration failed. Please review your details.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <div className="container portal-topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <Shield size={18} strokeWidth={2.2} />
            </span>
            <span>RESQ-SYNC</span>
          </Link>

          <Link to="/organisation-login" className="portal-back-link">
            <ArrowLeft size={16} />
            <span>Back to Organisation Login</span>
          </Link>
        </div>
      </header>

      <main className="portal-main">
        <div className="portal-card portal-card--wide">
          <div className="portal-badge portal-badge--org">
            <Building2 size={15} />
            <span>Organisation Registration</span>
          </div>

          <h1 className="portal-title">Register Emergency Organisation</h1>
          <p className="portal-subtitle">
            Register your agency to access the RESQ-SYNC Command Centre and
            coordination workflows.
          </p>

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

          <form className="portal-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <FormInput
                name="organisationName"
                label="Organisation Name"
                value={formData.organisationName}
                onChange={handleChange}
                placeholder="State Coastal Rescue Unit"
                error={errors.organisationName}
                required
              />
              <FormInput
                name="organisationType"
                type="select"
                label="Organisation Type"
                value={formData.organisationType}
                onChange={handleChange}
                options={ORGANISATION_TYPES}
                error={errors.organisationType}
                required
              />
              <FormInput
                name="officialEmail"
                type="email"
                label="Official Email"
                value={formData.officialEmail}
                onChange={handleChange}
                placeholder="command@agency.example"
                error={errors.officialEmail}
                required
              />
              <FormInput
                name="contactNumber"
                type="tel"
                label="Contact Number"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="+91 484 239 0100"
                error={errors.contactNumber}
                required
              />
              <FormInput
                name="registrationId"
                label="Registration ID"
                value={formData.registrationId}
                onChange={handleChange}
                placeholder="REG-NDMA-2026-0419"
                error={errors.registrationId}
                required
              />
              <FormInput
                name="district"
                label="District"
                value={formData.district}
                onChange={handleChange}
                placeholder="Ernakulam"
                error={errors.district}
                required
              />
              <FormInput
                name="address"
                label="Headquarters Address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Command Complex, Sector 4"
                error={errors.address}
                required
              />
              <FormInput
                name="state"
                label="State"
                value={formData.state}
                onChange={handleChange}
                placeholder="Kerala"
                error={errors.state}
                required
              />
              <FormInput
                name="password"
                type="password"
                label="Password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                error={errors.password}
                autoComplete="new-password"
                required
              />
              <FormInput
                name="confirmPassword"
                type="password"
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                error={errors.confirmPassword}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-navy portal-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoadingSpinner label="Registering agency..." />
              ) : (
                'Register Organisation'
              )}
            </button>
          </form>

          <div className="portal-switch">
            <span>Already registered?</span>
            <Link to="/organisation-login" className="portal-switch-link">
              Organisation Sign In
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OrganisationRegisterPage;
