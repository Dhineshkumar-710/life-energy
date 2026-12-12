export type Paise = number & { readonly __brand: "Paise" };
export type Minutes = number & { readonly __brand: "Minutes" };
export type Frequency = "weekly" | "monthly" | "quarterly" | "yearly";
export interface WageProfile { netIncome: Paise; incomePeriod: Frequency; contractedMinutesPerWeek: Minutes; commuteMinutesPerDay: Minutes; commuteDaysPerWeek: number; jobCosts: Paise; jobCostsPeriod: Frequency; preparationMinutesPerWeek: Minutes; recoveryMinutesPerWeek: Minutes; }
export interface WageRate { annualRealIncomePaise: Paise; annualConsumedMinutes: Minutes; }
export class InvalidAmountError extends Error {}
export class InvalidTimeError extends Error {}
export class NoHoursWorkedError extends Error {}
export class NonPositiveWageError extends Error {}
export class UnknownFrequencyError extends Error {}
