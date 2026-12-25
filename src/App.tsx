import { ChartCard } from './components/ChartCard';
import { DcaFormCard } from './components/DcaFormCard';
import { useDcaForm } from './hooks/useDcaForm';

function App() {
  const { values, errors, updateField, handleSubmit } = useDcaForm();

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

        <ChartCard mode={values.mode} />
      </main>
    </>
  );
}

export default App;
