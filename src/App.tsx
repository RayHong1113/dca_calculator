import { useState, type FormEvent } from 'react';

type Frequency = 'weekly' | 'biweekly' | 'monthly';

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

function App() {

  const [values, setValues] = useState<FormValues>({
  initialInvestment: '1000',
  recurringInvestment: '100',
  recurringFrequency: 'monthly',
  startDate: '',
  endDate: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  return (
    <>
      <header>DCA Calculator</header>
      <main>
        <p>From coming soon...</p>
      </main>
    </>
  );
}

export default App;