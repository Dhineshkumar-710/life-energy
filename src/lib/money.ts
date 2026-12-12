import { InvalidAmountError, Paise } from "./types";
export function parseMoney(input: string): Paise { if (!/^\d+(?:\.\d{1,2})?$/.test(input.trim())) throw new InvalidAmountError("Enter a non-negative amount with up to two decimals."); const [r, p = ""] = input.trim().split("."); return Number(r) * 100 + Number((p + "0").slice(0, 2)) as Paise; }
export function formatMoney(value: Paise): string { if (!Number.isInteger(value) || value < 0) throw new InvalidAmountError("Invalid paise amount."); return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value / 100); }
export function addMoney(a: Paise, b: Paise): Paise { return a + b as Paise; }
export function multiplyMoney(value: Paise, factor: number): Paise { if (!Number.isFinite(factor) || factor < 0) throw new InvalidAmountError("Invalid multiplier."); return Math.round(value * factor) as Paise; }
