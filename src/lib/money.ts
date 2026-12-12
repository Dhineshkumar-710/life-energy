import { InvalidAmountError, Paise, paiseFromInteger } from "./types";
export function parseMoney(input: string): Paise { const value = input.trim(); if (!/^\d+(?:\.\d{1,2})?$/.test(value)) throw new InvalidAmountError("Invalid money amount"); const [rupees, paise = ""] = value.split("."); return paiseFromInteger(Number(rupees) * 100 + Number((paise + "00").slice(0, 2))); }
export function formatMoney(value: Paise, currency: "INR" = "INR"): string { if (!Number.isSafeInteger(value) || value < 0) throw new InvalidAmountError("Invalid paise amount"); return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(value / 100); }
export function addMoney(a: Paise, b: Paise): Paise { return paiseFromInteger(a + b); }
export function multiplyMoney(value: Paise, factor: number): Paise { if (!Number.isFinite(factor) || factor < 0) throw new InvalidAmountError("Invalid multiplier"); return paiseFromInteger(Math.round(value * factor)); }
export function compareMoney(a: Paise, b: Paise): -1 | 0 | 1 { return a < b ? -1 : a > b ? 1 : 0; }
