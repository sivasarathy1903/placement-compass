import React from 'react';

const baseFieldClasses = (hasError?: boolean) =>
  `w-full px-3 py-2 text-sm rounded-xl bg-surface border text-ink placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-status-rejected-dot focus:ring-status-rejected-border focus:border-status-rejected-dot'
      : 'border-border focus:ring-primary-ring focus:border-primary'
  }`;

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  labelRight?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, labelRight, id, className = '', ...rest }, ref) => (
    <div>
      {(label || labelRight) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <label htmlFor={id} className="block text-xs font-semibold text-ink-muted">
              {label}
            </label>
          )}
          {labelRight}
        </div>
      )}
      <input
        ref={ref}
        id={id}
        className={`${baseFieldClasses(Boolean(error))} ${className}`}
        {...rest}
      />
      {error && <p className="mt-1.5 text-xs text-status-rejected-text font-medium">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, className = '', children, ...rest }, ref) => (
    <div>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-ink-muted mb-1.5">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        className={`${baseFieldClasses(Boolean(error))} ${className}`}
        {...rest}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs text-status-rejected-text font-medium">{error}</p>}
    </div>
  )
);
Select.displayName = 'Select';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className = '', ...rest }, ref) => (
    <div>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-ink-muted mb-1.5">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={`${baseFieldClasses(Boolean(error))} resize-none ${className}`}
        {...rest}
      />
      {error && <p className="mt-1.5 text-xs text-status-rejected-text font-medium">{error}</p>}
    </div>
  )
);
Textarea.displayName = 'Textarea';

export default Input;
