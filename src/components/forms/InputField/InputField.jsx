import './InputField.css';

export const InputField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  hint,
  className = '',
}) => (
  <div className={`form-group ${className}`}>
    {label && (
      <label className="form-label" htmlFor={name}>
        {label}
        {required && <span className="form-label__required">*</span>}
      </label>
    )}
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      className={`form-input ${error ? 'form-input--error' : ''}`}
      aria-invalid={!!error}
      aria-describedby={error ? `${name}-error` : undefined}
    />
    {hint && <span className="form-hint">{hint}</span>}
    {error && <span className="form-error" id={`${name}-error`}>{error}</span>}
  </div>
);

export const TextareaField = ({
  label, name, value, onChange, placeholder,
  required = false, disabled = false, error, hint, rows = 4, className = '',
}) => (
  <div className={`form-group ${className}`}>
    {label && (
      <label className="form-label" htmlFor={name}>
        {label}{required && <span className="form-label__required">*</span>}
      </label>
    )}
    <textarea
      id={name} name={name} value={value} onChange={onChange}
      placeholder={placeholder} required={required} disabled={disabled}
      rows={rows} className={`form-textarea ${error ? 'form-textarea--error' : ''}`}
    />
    {hint && <span className="form-hint">{hint}</span>}
    {error && <span className="form-error" id={`${name}-error`}>{error}</span>}
  </div>
);

export const SelectField = ({
  label, name, value, onChange, options = [],
  required = false, disabled = false, error, hint, placeholder, className = '',
}) => (
  <div className={`form-group ${className}`}>
    {label && (
      <label className="form-label" htmlFor={name}>
        {label}{required && <span className="form-label__required">*</span>}
      </label>
    )}
    <select
      id={name} name={name} value={value} onChange={onChange}
      required={required} disabled={disabled}
      className={`form-select ${error ? 'form-select--error' : ''}`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) =>
        typeof opt === 'string'
          ? <option key={opt} value={opt}>{opt}</option>
          : <option key={opt.value} value={opt.value}>{opt.label}</option>
      )}
    </select>
    {hint && <span className="form-hint">{hint}</span>}
    {error && <span className="form-error">{error}</span>}
  </div>
);

export const Toggle = ({ label, checked, onChange, name }) => (
  <div className="toggle-wrapper">
    <label className="toggle" htmlFor={name}>
      <input
        id={name} name={name} type="checkbox"
        className="toggle__input" checked={checked} onChange={onChange}
      />
      <span className="toggle__slider" />
    </label>
    {label && <span className="toggle__label">{label}</span>}
  </div>
);

export const FormRow = ({ children }) => (
  <div className="form-row">{children}</div>
);

export default InputField;
