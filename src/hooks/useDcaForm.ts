import { useState, type SubmitEvent } from 'react';
import {
  DEFAULT_DCA_CONFIG,
  type CalculationMode,
  type FormErrors,
  type FormValues,
  type ModeFormFields,
} from '../types/dca';
import { getDefaultDateRange } from '../utils/date';

const createInitialFieldsByMode = (): Record<CalculationMode, ModeFormFields> => {
  const { startDate, endDate } = getDefaultDateRange();
  const baseFields: ModeFormFields = {
    initialInvestment: String(DEFAULT_DCA_CONFIG.initialInvestment),
    recurringInvestment: String(DEFAULT_DCA_CONFIG.recurringInvestment),
    recurringFrequency: DEFAULT_DCA_CONFIG.recurringFrequency,
    startDate,
    endDate,
    annualReturn: String(DEFAULT_DCA_CONFIG.annualReturn),
    periodYears: String(DEFAULT_DCA_CONFIG.periodYears),
  };

  return {
    'real-asset': { ...baseFields },
    'fixed-rate': { ...baseFields },
  };
};

export function useDcaForm() {
  const [mode, setMode] = useState<CalculationMode>('real-asset');
  const [fieldsByMode, setFieldsByMode] = useState<
    Record<CalculationMode, ModeFormFields>
  >(createInitialFieldsByMode);
  const [errorsByMode, setErrorsByMode] = useState<
    Record<CalculationMode, FormErrors>
  >({
    'real-asset': {},
    'fixed-rate': {},
  });

  const activeFields = fieldsByMode[mode];
  const values: FormValues = { mode, ...activeFields };
  const errors: FormErrors = errorsByMode[mode];

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    if (field === 'mode') {
      setMode(value as CalculationMode);
      return;
    }

    const fieldKey = field as keyof ModeFormFields;
    setFieldsByMode((prev) => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        [fieldKey]: value,
      },
    }));

    if (fieldKey !== 'recurringFrequency') {
      setErrorsByMode((prev) => ({
        ...prev,
        [mode]: {
          ...prev[mode],
          [fieldKey]: undefined,
          ...(fieldKey === 'startDate' ? { endDate: undefined } : {}),
        },
      }));
    }
  };

  const handleSubmit = (
    e: SubmitEvent<HTMLFormElement>,
    onValidSubmit?: (values: FormValues) => void
  ) => {
    e.preventDefault();

    // Default empty numeric inputs to "0" for the active mode only
    const nextFields: ModeFormFields = {
      ...activeFields,
      initialInvestment:
        activeFields.initialInvestment.trim() === ''
          ? '0'
          : activeFields.initialInvestment,
      recurringInvestment:
        activeFields.recurringInvestment.trim() === ''
          ? '0'
          : activeFields.recurringInvestment,
      annualReturn:
        mode === 'fixed-rate' && activeFields.annualReturn.trim() === ''
          ? '0'
          : activeFields.annualReturn,
    };

    setFieldsByMode((prev) => ({
      ...prev,
      [mode]: nextFields,
    }));

    // Collect validation errors for the active mode only
    const nextErrors: FormErrors = {};

    if (Number(nextFields.initialInvestment) < 0) {
      nextErrors.initialInvestment = 'Initial investment cannot be negative.';
    }

    if (Number(nextFields.recurringInvestment) < 0) {
      nextErrors.recurringInvestment = 'Recurring investment cannot be negative.';
    }

    if (mode === 'real-asset') {
      if (!nextFields.startDate) {
        nextErrors.startDate = 'Please select a valid start date.';
      }

      if (!nextFields.endDate) {
        nextErrors.endDate = 'Please select a valid end date.';
      } else if (
        nextFields.startDate &&
        nextFields.endDate <= nextFields.startDate
      ) {
        nextErrors.endDate = 'End date must be later than start date.';
      }
    } else {
      if (Number(nextFields.annualReturn) < -100) {
        nextErrors.annualReturn = 'Annual return cannot be less than -100%.';
      }

      if (
        nextFields.periodYears.trim() === '' ||
        Number(nextFields.periodYears) <= 0
      ) {
        nextErrors.periodYears = 'Period must be greater than 0 years.';
      }
    }

    setErrorsByMode((prev) => ({
      ...prev,
      [mode]: nextErrors,
    }));

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const validatedValues: FormValues = { mode, ...nextFields };
    if (onValidSubmit) {
      onValidSubmit(validatedValues);
    }
  };

  return {
    values,
    errors,
    updateField,
    handleSubmit,
  };
}
