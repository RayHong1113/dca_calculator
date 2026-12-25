import { useState } from 'react';
import { ChartCard } from './components/ChartCard';
import { DcaFormCard } from './components/DcaFormCard';
import { useDcaForm, type FormValues } from './hooks/useDcaForm';
import {
  calculateFixedRateDca,
  type DcaCalculationResult,
} from './utils/dcaCalculation';

const computeFixedRateFromForm = (values: FormValues): DcaCalculationResult =>
  calculateFixedRateDca({
    initialInvestment: Number(values.initialInvestment),
    recurringInvestment: Number(values.recurringInvestment),
    recurringFrequency: values.recurringFrequency,
    annualReturn: Number(values.annualReturn),
    periodYears: Number(values.periodYears),
  });

function App() {
  const [fixedRateResult, setFixedRateResult] = useState<DcaCalculationResult | null>(
    () =>
      calculateFixedRateDca({
        initialInvestment: 1000,
        recurringInvestment: 100,
        recurringFrequency: 'monthly',
        annualReturn: 8,
        periodYears: 10,
      })
  );

  const handleValidSubmit = (validatedValues: FormValues) => {
    if (validatedValues.mode === 'fixed-rate') {
      setFixedRateResult(computeFixedRateFromForm(validatedValues));
    }
  };

  const { values, errors, updateField, handleSubmit } = useDcaForm(handleValidSubmit);

  return (
    <>
      <header>DCA Calculator</header>
      <main className="dashboard">
        <DcaFormCard
          values={values}
          errors={errors}
          onFieldChange={updateField}
          onSubmit={handleSubmit}
        />

        <ChartCard
          mode={values.mode}
          result={values.mode === 'fixed-rate' ? fixedRateResult : null}
        />
      </main>
    </>
  );
}

export default App;
