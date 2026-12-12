import { describe, expect, it } from "vitest";
import { addMoney, compareMoney, formatMoney, multiplyMoney, parseMoney } from "./money";
import { InvalidAmountError } from "./types";
const p = (s: string) => parseMoney(s);
describe("money", () => {
  it("parses, formats, adds, multiplies and compares", () => { expect(p("12.34")).toBe(1234); expect(formatMoney(p("12.34"))).toContain("12.34"); expect(addMoney(p("1"), p("2"))).toBe(300); expect(multiplyMoney(p("1"), 2.5)).toBe(250); expect(compareMoney(p("1"), p("2"))).toBe(-1); });
  it("supports zero and a rounding boundary", () => { expect(p("0")).toBe(0); expect(multiplyMoney(p("1"), .005)).toBe(1); });
  it("rejects malformed, negative, non-finite and unsafe values", () => { for (const value of ["", "-1", "1.234", "Infinity", "999999999999999999999999"]) expect(() => p(value)).toThrow(InvalidAmountError); expect(() => multiplyMoney(p("1"), -1)).toThrow(InvalidAmountError); });
});
