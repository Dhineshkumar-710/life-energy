export type Paise = number & { readonly __brand: "Paise" };
export type Minutes = number & { readonly __brand: "Minutes" };
export type Frequency = "weekly" | "monthly" | "quarterly" | "yearly";
export function paiseFromInteger(value: number): Paise { if (!Number.isSafeInteger(value) || value < 0) throw new InvalidAmountError("Invalid paise value"); return value as Paise; }
export function signedPaiseFromInteger(value: number): Paise { if (!Number.isSafeInteger(value)) throw new InvalidAmountError("Invalid paise value"); return value as Paise; }
export function minutesFromInteger(value: number): Minutes { if (!Number.isSafeInteger(value) || value < 0) throw new InvalidTimeError("Invalid minute value"); return value as Minutes; }
export interface WageProfile { netIncome: Paise; incomePeriod: Frequency; incomeHistory?: Paise[]; commuteMinutesPerWeek?: Minutes; contractedMinutesPerWeek: Minutes; commuteMinutesPerDay: Minutes; commuteDaysPerWeek: number; jobCosts: Paise; jobCostsPeriod: Frequency; preparationMinutesPerWeek: Minutes; recoveryMinutesPerWeek: Minutes; averagingMonths?: number; }
export interface WageRate { annualRealIncomePaise: Paise; annualConsumedMinutes: Minutes; }
export class InvalidAmountError extends Error { name = "InvalidAmountError"; }
export class InvalidTimeError extends Error { name = "InvalidTimeError"; }
export class NoHoursWorkedError extends Error { name = "NoHoursWorkedError"; }
export class NonPositiveWageError extends Error { name = "NonPositiveWageError"; }
export class UnknownFrequencyError extends Error { name = "UnknownFrequencyError"; }
export class InvalidRateError extends Error { name = "InvalidRateError"; }
export class StorageDataError extends Error { name = "StorageDataError"; }
