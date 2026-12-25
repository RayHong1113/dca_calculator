interface FormInputProps {
  id: string;
  label: string;
  type?: 'text' | 'number' | 'date';
  value: string;
  error?: string;
  placeholder?: string;
  min?: string;
  step?: string;
  onChange: (value: string) => void;
}

export function FormInput({
  id,
  label,
  type = 'text',
  value,
  error,
  placeholder,
  min,
  step,
  onChange,
}: FormInputProps) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        min={min}
        step={step}
        placeholder={placeholder}
        value={value}
        className={error ? 'input-error' : ''}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && (
        <span id={`${id}-error`} className="error-message">
          {error}
        </span>
      )}
    </>
  );
}
