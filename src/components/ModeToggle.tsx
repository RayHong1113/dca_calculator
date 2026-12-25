export interface ModeOption<T extends string = string> {
  value: T;
  label: string;
}

interface ModeToggleProps<T extends string = string> {
  value: T;
  options: readonly ModeOption<T>[];
  onChange: (value: T) => void;
}

export function ModeToggle<T extends string = string>({
  value,
  options,
  onChange,
}: ModeToggleProps<T>) {
  return (
    <div className="mode-toggle" role="tablist" aria-label="Calculation mode">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`mode-toggle-btn${isActive ? ' active' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
