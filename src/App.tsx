import { useState, type SubmitEvent } from 'react';
import { FormInput } from './components/FormInput';
import { FormSelect, type SelectOption } from './components/FormSelect';

type Frequency = 'weekly' | 'biweekly' | 'monthly';

const FREQUENCY_OPTIONS: readonly SelectOption<Frequency>[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
];

interface FormValues {
  initialInvestment: string;
  recurringInvestment: string;
  recurringFrequency: Frequency;
  startDate: string;
  endDate: string;
}

interface FormErrors {
  initialInvestment?: string;
  recurringInvestment?: string;
  startDate?: string;
  endDate?: string;
}

const formatDateForInput = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDefaultDateRange = (): { startDate: string; endDate: string } => {
  const today = new Date();
  const targetYear = today.getFullYear() - 3;
  const targetMonth = today.getMonth();
  const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const threeYearsAgo = new Date(
    targetYear,
    targetMonth,
    Math.min(today.getDate(), lastDayOfTargetMonth)
  );

  return {
    startDate: formatDateForInput(threeYearsAgo),
    endDate: formatDateForInput(today),
  };
};

function App() {
  const [values, setValues] = useState<FormValues>(() => {
    const { startDate, endDate } = getDefaultDateRange();
    return {
      initialInvestment: '1000',
      recurringInvestment: '100',
      recurringFrequency: 'monthly',
      startDate,
      endDate,
    };
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Default empty numeric inputs to "0"
    const nextValues: FormValues = {
      ...values,
      initialInvestment:
        values.initialInvestment.trim() === '' ? '0' : values.initialInvestment,
      recurringInvestment:
        values.recurringInvestment.trim() === '' ? '0' : values.recurringInvestment,
    };
    setValues(nextValues);

    // Collect validation errors
    const nextErrors: FormErrors = {};

    if (Number(nextValues.initialInvestment) < 0) {
      nextErrors.initialInvestment = 'Initial investment cannot be negative.';
    }

    if (Number(nextValues.recurringInvestment) < 0) {
      nextErrors.recurringInvestment = 'Recurring investment cannot be negative.';
    }

    if (!nextValues.startDate) {
      nextErrors.startDate = 'Please select a valid start date.';
    }

    if (!nextValues.endDate) {
      nextErrors.endDate = 'Please select a valid end date.';
    } else if (nextValues.startDate && nextValues.endDate <= nextValues.startDate) {
      nextErrors.endDate = 'End date must be later than start date.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    // TODO: Implement DCA calculation logic and render results
    console.log('Validated form values:', nextValues);
  };

  return (
    <>
      <header>DCA Calculator</header>
      <main>
        <form id="dca-form" onSubmit={handleSubmit} noValidate>
          <FormInput
            id="initial-investment"
            label="Initial Investment($)"
            type="number"
            min="0"
            step="any"
            placeholder="Enter initial investment amount"
            value={values.initialInvestment}
            error={errors.initialInvestment}
            onChange={(val) => {
              setValues({ ...values, initialInvestment: val });
              setErrors({ ...errors, initialInvestment: undefined });
            }}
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
            onChange={(val) => {
              setValues({ ...values, recurringInvestment: val });
              setErrors({ ...errors, recurringInvestment: undefined });
            }}
          />

          <FormSelect
            id="recurring-frequency"
            label="Recurring Investment Frequency"
            value={values.recurringFrequency}
            options={FREQUENCY_OPTIONS}
            onChange={(val) => setValues({ ...values, recurringFrequency: val })}
          />

          <FormInput
            id="start-date"
            label="Start Date"
            type="date"
            value={values.startDate}
            error={errors.startDate}
            onChange={(val) => {
              setValues({ ...values, startDate: val });
              setErrors({ ...errors, startDate: undefined, endDate: undefined });
            }}
          />

          <FormInput
            id="end-date"
            label="End Date"
            type="date"
            value={values.endDate}
            error={errors.endDate}
            onChange={(val) => {
              setValues({ ...values, endDate: val });
              setErrors({ ...errors, endDate: undefined });
            }}
          />

          <button type="submit" id="calculate-btn">
            Calculate
          </button>
        </form>

        {/* Reserved container for future calculation results */}
        <section id="result" className="result-section" aria-live="polite" hidden />
      </main>
    </>
  );
}

export default App;
