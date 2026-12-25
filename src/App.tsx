import { FormInput } from './components/FormInput';
import { FormSelect, type SelectOption } from './components/FormSelect';
import { ModeToggle, type ModeOption } from './components/ModeToggle';
import {
  useDcaForm,
  type CalculationMode,
  type Frequency,
} from './hooks/useDcaForm';

const MODE_OPTIONS: readonly ModeOption<CalculationMode>[] = [
  { value: 'real-asset', label: 'By Real Asset' },
  { value: 'fixed-rate', label: 'By Fixed Rate' },
];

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
      <main className="dashboard">
        <section className="card form-card">
          <ModeToggle
            value={values.mode}
            options={MODE_OPTIONS}
            onChange={(mode) => updateField('mode', mode)}
          />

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

            {values.mode === 'real-asset' ? (
              <>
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
                  onChange={(val) => updateField('annualReturn', val)}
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
                  onChange={(val) => updateField('periodYears', val)}
                />
              </>
            )}

            <button type="submit" id="calculate-btn">
              Calculate
            </button>
          </form>
        </section>

        <section id="result" className="card chart-card" aria-live="polite">
          <div className="chart-card-header">
            <h2>Investment Growth</h2>
            <p className="chart-subtitle">
             
            </p>
          </div>

          {/* Reserved container for the future chart */}
          <div className="chart-placeholder">
            <p>Chart will appear here after calculation.</p>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;
