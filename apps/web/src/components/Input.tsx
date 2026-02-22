import './Input.css';

import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  helperText?: string;
  errorText?: string;
};

const Input = ({
  label,
  id,
  className = '',
  helperText,
  errorText,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) => {
  const inputId = id ?? `input-${label}`;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const errorId = errorText ? `${inputId}-error` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <label className="ui-input__wrapper" htmlFor={inputId}>
      <span className="ui-input__label">{label}</span>
      <input
        {...props}
        id={inputId}
        aria-invalid={Boolean(errorText) || ariaInvalid}
        aria-describedby={describedBy}
        className={`ui-input ${errorText ? 'is-error' : ''} ${className}`.trim()}
      />
      {helperText ? (
        <span id={helperId} className="ui-input__helper">
          {helperText}
        </span>
      ) : null}
      {errorText ? (
        <span id={errorId} className="ui-input__error" role="alert">
          {errorText}
        </span>
      ) : null}
    </label>
  );
};

export default Input;
