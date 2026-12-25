export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface FormSelectProps<T extends string = string> {
  id: string;
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  error?: string;
  onChange: (value: T) => void;
}

export function FormSelect<T extends string = string>({
  id,
  label,
  value,
  options,
  error,
  onChange,
}: FormSelectProps<T>) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        className={error ? 'input-error' : ''}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <span id={`${id}-error`} className="error-message">
          {error}
        </span>
      )}
    </>
  );
}
