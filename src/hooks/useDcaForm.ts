import { useState, type SubmitEvent } from 'react';
import { getDefaultDateRange } from '../utils/date';

export type CalculationMode = 'real-asset' | 'fixed-rate';
export type Frequency = 'weekly' | 'biweekly' | 'monthly';

export interface FormValues {
  mode: CalculationMode;
  initialInvestment: string;
  recurringInvestment: string;
  recurringFrequency: Frequency;
  startDate: string;
  endDate: string;
  annualReturn: string;
  periodYears: string;
}

export interface FormErrors {
  initialInvestment?: string;
  recurringInvestment?: string;
  startDate?: string;
  endDate?: string;
  annualReturn?: string;
  periodYears?: string;
}

export function useDcaForm(onValidSubmit?: (values: FormValues) => void) {
  const [values, setValues] = useState<FormValues>(() => {
    const { startDate, endDate } = getDefaultDateRange();
    return {
      mode: 'real-asset',
      initialInvestment: '1000',
      recurringInvestment: '100',
      recurringFrequency: 'monthly',
      startDate,
      endDate,
      annualReturn: '8',
      periodYears: '10',
    };
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = <K extends keyof FormValues>(field: K, value: FormValues[K]) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === 'mode') {
      // Clear mode-specific errors when switching calculation modes
      setErrors((prev) => ({
        ...prev,
        startDate: undefined,
        endDate: undefined,
        annualReturn: undefined,
        periodYears: undefined,
      }));
      return;
    }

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
      annualReturn:
        values.mode === 'fixed-rate' && values.annualReturn.trim() === ''
          ? '0'
          : values.annualReturn,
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

    if (nextValues.mode === 'real-asset') {
      if (!nextValues.startDate) {
        nextErrors.startDate = 'Please select a valid start date.';
      }

      if (!nextValues.endDate) {
        nextErrors.endDate = 'Please select a valid end date.';
      } else if (nextValues.startDate && nextValues.endDate <= nextValues.startDate) {
        nextErrors.endDate = 'End date must be later than start date.';
      }
    } else {
      if (Number(nextValues.annualReturn) < -100) {
        nextErrors.annualReturn = 'Annual return cannot be less than -100%.';
      }

      if (
        nextValues.periodYears.trim() === '' ||
        Number(nextValues.periodYears) <= 0
      ) {
        nextErrors.periodYears = 'Period must be greater than 0 years.';
      }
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
