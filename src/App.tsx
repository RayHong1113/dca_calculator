import { useState, type SubmitEvent } from 'react';
import { ChartCard } from './components/ChartCard';
import { DcaFormCard } from './components/DcaFormCard';
import { useDcaForm } from './hooks/useDcaForm';
import { useRealAssetBacktest } from './hooks/useRealAssetBacktest';
import {
  calculateDefaultFixedRateDca,
  computeFixedRateFromForm,
  type DcaCalculationResult,
} from './utils/dcaCalculation';

function App() {
  const [fixedRateResult, setFixedRateResult] =
    useState<DcaCalculationResult | null>(calculateDefaultFixedRateDca);
  const { values, errors, updateField, handleSubmit } = useDcaForm();
  const realAsset = useRealAssetBacktest(values.mode);

  const onFormSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    handleSubmit(e, (validatedValues) => {
      if (validatedValues.mode === 'fixed-rate') {
        setFixedRateResult(computeFixedRateFromForm(validatedValues));
        return;
      }

      realAsset.submitRealAssetForm(validatedValues);
    });
  };

  return (
    <>
      <header>DCA Calculator</header>
      <main className="dashboard">
        <DcaFormCard
          values={values}
          errors={errors}
          onFieldChange={updateField}
          onSubmit={onFormSubmit}
        />

        <ChartCard
          mode={values.mode}
          fixedRateResult={fixedRateResult}
          selectedAssets={realAsset.selectedAssets}
          realAssetResult={realAsset.result}
          isLoadingRealAsset={realAsset.isLoading}
          realAssetError={realAsset.error}
          onAddAsset={realAsset.addAsset}
          onRemoveAsset={realAsset.removeAsset}
          onClearAssets={realAsset.clearAssets}
        />
      </main>
    </>
  );
}

export default App;
