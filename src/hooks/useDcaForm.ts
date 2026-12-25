import { useState, type SubmitEvent } from 'react';
import { getDefaultDateRange } from '../utils/date';

export type Frequency = 'weekly' | 'biweekly' | 'monthly';

export interface FormValues {
  initialInvestment: string;
  recurringInvestment: string;
  recurringFrequency: Frequency;
  startDate: string;
  endDate: string;
}

export interface FormErrors {
  initialInvestment?: string;
  recurringInvestment?: string;
  startDate?: string;
  endDate?: string;
}

export function useDcaForm(onValidSubmit?: (values: FormValues) => void) {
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

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field !== 'recurringFrequency') {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        ...(field === 'startDate' ? { endDate: undefined } : {}),
      }));
    }
  };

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

    if (onValidSubmit) {
      onValidSubmit(nextValues);
    } else {
      console.log('Validated form values:', nextValues);
    }
  };

  return {
    values,
    errors,
    updateField,
    handleSubmit,
  };
}
