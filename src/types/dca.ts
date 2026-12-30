export type CalculationMode = 'real-asset' | 'fixed-rate';
export type Frequency = 'weekly' | 'biweekly' | 'monthly';

export interface ModeFormFields {
  initialInvestment: string;
  recurringInvestment: string;
  recurringFrequency: Frequency;
  startDate: string;
  endDate: string;
  annualReturn: string;
  periodYears: string;
}

export interface FormValues extends ModeFormFields {
  mode: CalculationMode;
}

export interface FormErrors {
  initialInvestment?: string;
  recurringInvestment?: string;
  startDate?: string;
  endDate?: string;
  annualReturn?: string;
  periodYears?: string;
}

export const DEFAULT_DCA_CONFIG = {
  initialInvestment: 1000,
  recurringInvestment: 100,
  recurringFrequency: 'monthly' as Frequency,
  annualReturn: 8,
  periodYears: 10,
} as const;
