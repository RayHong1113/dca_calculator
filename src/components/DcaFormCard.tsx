import type { SubmitEvent } from 'react';
import { FormInput } from './FormInput';
import { FormSelect, type SelectOption } from './FormSelect';
import { ModeToggle, type ModeOption } from './ModeToggle';
import type {
  CalculationMode,
  FormErrors,
  FormValues,
  Frequency,
} from '../hooks/useDcaForm';

const MODE_OPTIONS: readonly ModeOption<CalculationMode>[] = [
  { value: 'real-asset', label: 'By Real Asset' },
  { value: 'fixed-rate', label: 'By Fixed Rate' },
];

const FREQUENCY_OPTIONS: readonly SelectOption<Frequency>[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
];

interface DcaFormCardProps {
  values: FormValues;
  errors: FormErrors;
  onFieldChange: <K extends keyof FormValues>(field: K, value: FormValues[K]) => void;
  onSubmit: (e: SubmitEvent<HTMLFormElement>) => void;
}

export function DcaFormCard({
  values,
  errors,
  onFieldChange,
  onSubmit,
}: DcaFormCardProps) {
  return (
    <section className="card form-card">
      <ModeToggle
        value={values.mode}
        options={MODE_OPTIONS}
        onChange={(mode) => onFieldChange('mode', mode)}
      />

      <form id="dca-form" onSubmit={onSubmit} noValidate>
        <FormInput
          id="initial-investment"
          label="Initial Investment($)"
          type="number"
          min="0"
          step="any"
          placeholder="Enter initial investment amount"
          value={values.initialInvestment}
          error={errors.initialInvestment}
          onChange={(val) => onFieldChange('initialInvestment', val)}
        />

        <FormInput
          id="recurring-investment"
          label="Recurring Investment($)"
          type="number"
          min="0"
          step="any"
          placeholder="Enter recurring investment amount"
          value={values.recurringInvestment}
          error={errors.recurringInvestment}
          onChange={(val) => onFieldChange('recurringInvestment', val)}
        />

        <FormSelect
          id="recurring-frequency"
          label="Recurring Investment Frequency"
          value={values.recurringFrequency}
          options={FREQUENCY_OPTIONS}
          onChange={(val) => onFieldChange('recurringFrequency', val)}
        />

        {values.mode === 'real-asset' ? (
          <>
            <FormInput
              id="start-date"
              label="Start Date"
              type="date"
              value={values.startDate}
              error={errors.startDate}
              onChange={(val) => onFieldChange('startDate', val)}
            />

            <FormInput
              id="end-date"
              label="End Date"
              type="date"
              value={values.endDate}
              error={errors.endDate}
              onChange={(val) => onFieldChange('endDate', val)}
            />
          </>
        ) : (
          <>
            <FormInput
              id="annual-return"
              label="Annual return (%)"
              type="number"
              step="any"
              placeholder="Enter expected annual return"
              value={values.annualReturn}
              error={errors.annualReturn}
              onChange={(val) => onFieldChange('annualReturn', val)}
            />

            <FormInput
              id="period-years"
              label="Period (year)"
              type="number"
              min="1"
              step="any"
              placeholder="Enter investment period in years"
              value={values.periodYears}
              error={errors.periodYears}
              onChange={(val) => onFieldChange('periodYears', val)}
            />
          </>
        )}

        <button type="submit" id="calculate-btn">
          Calculate
        </button>
      </form>
    </section>
  );
}
