import { SavedExpense } from "./expenses"; import { Paise, StorageDataError, WageProfile } from "./types";
export interface StoredState { schemaVersion: 1; profile: WageProfile; expenses: SavedExpense[]; }
const key = "life-energy-state";
const fallback: StoredState = { schemaVersion: 1, profile: { netIncome: 0 as Paise, incomePeriod: "monthly", contractedMinutesPerWeek: 0 as never, commuteMinutesPerDay: 0 as never, commuteDaysPerWeek: 0, jobCosts: 0 as Paise, jobCostsPeriod: "monthly", preparationMinutesPerWeek: 0 as never, recoveryMinutesPerWeek: 0 as never }, expenses: [] };
function validate(value: unknown): StoredState { if (!value || typeof value !== "object" || (value as { schemaVersion?: unknown }).schemaVersion !== 1 || !Array.isArray((value as { expenses?: unknown }).expenses) || !(value as { profile?: unknown }).profile) throw new StorageDataError("Invalid stored state"); return value as StoredState; }
export function loadState(): StoredState { try { const raw = window.localStorage.getItem(key); return raw ? validate(JSON.parse(raw)) : fallback; } catch (error) { if (error instanceof StorageDataError) throw error; throw new StorageDataError("Storage unavailable"); } }
export function saveState(state: StoredState): void { try { window.localStorage.setItem(key, exportState(state)); } catch { throw new StorageDataError("Storage unavailable"); } }
export function exportState(state: StoredState): string { return JSON.stringify(validate(state)); }
export function importState(serialized: string): StoredState { try { return validate(JSON.parse(serialized)); } catch (error) { if (error instanceof StorageDataError) throw error; throw new StorageDataError("Invalid JSON"); } }
