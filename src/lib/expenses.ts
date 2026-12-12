import { recurringAnnualHours } from "./convert"; import { Paise, Frequency, WageRate, paiseFromInteger } from "./types";
export interface SavedExpense { id: string; label: string; amount: Paise; frequency: Frequency; wageAtEntry: WageRate; createdAt: string; }
export function annualExpenseAmount(expense: SavedExpense): Paise { const factors: Record<Frequency, number> = { weekly: 52, monthly: 12, quarterly: 4, yearly: 1 }; return paiseFromInteger(expense.amount * factors[expense.frequency]); }
export function annualExpenseHoursAtEntry(expense: SavedExpense): number { return recurringAnnualHours(expense.amount, expense.frequency, expense.wageAtEntry); }
export function annualExpenseHoursAtCurrentWage(expense: SavedExpense, wage: WageRate): number { return recurringAnnualHours(expense.amount, expense.frequency, wage); }
