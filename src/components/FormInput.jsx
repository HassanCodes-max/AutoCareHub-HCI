// Labelled form controls. Every input has a visible <label>, an optional hint,
// and an error message linked with aria-describedby so screen readers read it.

import { useState } from 'react';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';

function describedBy(id, hint, error) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
}

function FieldShell({ id, label, required, hint, error, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="field-required" aria-hidden="true"> *</span> : <span className="field-optional"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          <CircleAlert size={16} aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}

/**
 * <FormField as="input|select|textarea" label="..." options={[...]} {...form.field('name')} />
 * `options` may be strings or { value, label } objects.
 */
export default function FormField({ as = 'input', label, hint, error, required, options = [], placeholderOption, className, ...props }) {
  const common = {
    ...props,
    className: `input${error ? ' input-invalid' : ''}`,
    'aria-invalid': error ? 'true' : undefined,
    'aria-required': required ? 'true' : undefined,
    'aria-describedby': describedBy(props.id, hint, error),
  };

  let control;
  if (as === 'select') {
    control = (
      <select {...common}>
        {placeholderOption && <option value="">{placeholderOption}</option>}
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const text = typeof option === 'string' ? option : option.label;
          return <option key={value} value={value}>{text}</option>;
        })}
      </select>
    );
  } else if (as === 'textarea') {
    control = <textarea rows={3} {...common} />;
  } else {
    control = <input {...common} />;
  }

  return (
    <FieldShell id={props.id} label={label} required={required} hint={hint} error={error} className={className}>
      {control}
    </FieldShell>
  );
}

/** Password input with a show/hide toggle (user control, error prevention). */
export function PasswordField({ label, hint, error, required, autoComplete = 'current-password', ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={props.id} label={label} required={required} hint={hint} error={error}>
      <div className="input-with-button">
        <input
          {...props}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          className={`input${error ? ' input-invalid' : ''}`}
          aria-invalid={error ? 'true' : undefined}
          aria-required={required ? 'true' : undefined}
          aria-describedby={describedBy(props.id, hint, error)}
        />
        <button
          type="button"
          className="input-inline-btn"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
    </FieldShell>
  );
}

/** Checkbox with label to the right (large clickable area). */
export function CheckboxField({ id, name, checked, onChange, onBlur, label, error, children }) {
  return (
    <div className="field">
      <div className="checkbox-row">
        <input
          type="checkbox"
          id={id}
          name={name}
          checked={!!checked}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <label htmlFor={id}>{label}</label>
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error">
          <CircleAlert size={16} aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}

/** Summary alert shown at the top of a form after a failed submit. */
export function FormAlert({ message }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger" role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
