import { FormInput } from './components/FormInput';
import { FormSelect, type SelectOption } from './components/FormSelect';
import { useDcaForm, type Frequency } from './hooks/useDcaForm';

const FREQUENCY_OPTIONS: readonly SelectOption<Frequency>[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-weekly' },
  { value: 'monthly', label: 'Monthly' },
];

function App() {
  const { values, errors, updateField, handleSubmit } = useDcaForm();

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
            onChange={(val) => updateField('initialInvestment', val)}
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
            onChange={(val) => updateField('recurringInvestment', val)}
          />

          <FormSelect
            id="recurring-frequency"
            label="Recurring Investment Frequency"
            value={values.recurringFrequency}
            options={FREQUENCY_OPTIONS}
            onChange={(val) => updateField('recurringFrequency', val)}
          />

          <FormInput
            id="start-date"
            label="Start Date"
            type="date"
            value={values.startDate}
            error={errors.startDate}
            onChange={(val) => updateField('startDate', val)}
          />

          <FormInput
            id="end-date"
            label="End Date"
            type="date"
            value={values.endDate}
            error={errors.endDate}
            onChange={(val) => updateField('endDate', val)}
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
