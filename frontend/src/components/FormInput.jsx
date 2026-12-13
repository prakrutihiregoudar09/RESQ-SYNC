import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Reusable form field supporting text/email/password/number/select/textarea and validation errors.
 */
function FormInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  required = false,
  options = [],
  rows = 3,
  min,
  max,
  fullWidth = false,
  autoComplete,
  disabled = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name;
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`form-field ${fullWidth ? 'form-field--full' : ''}`}>
      {label && (
        <label className="form-label" htmlFor={inputId}>
          {label} {required && <span style={{ color: 'var(--emergency-red)' }}>*</span>}
        </label>
      )}

      {type === 'select' ? (
        <select
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`form-select ${error ? 'form-input--error' : ''}`}
        >
          {options.map((opt) => {
            const optionValue = typeof opt === 'string' ? opt : opt.value;
            const optionLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className={`form-textarea ${error ? 'form-input--error' : ''}`}
        />
      ) : (
        <div className="form-input-wrap">
          <input
            id={inputId}
            name={name}
            type={resolvedType}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            min={min}
            max={max}
            autoComplete={autoComplete}
            disabled={disabled}
            className={`form-input ${isPassword ? 'form-input--with-icon' : ''} ${
              error ? 'form-input--error' : ''
            }`}
          />
          {isPassword && (
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          )}
        </div>
      )}

      {error && <span className="form-error-text">{error}</span>}
    </div>
  );
}

export default FormInput;
