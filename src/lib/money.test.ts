import { describe, expect, it } from "vitest";
import { formatMoney, parseMoney } from "./money";
import { InvalidAmountError } from "./types";

describe("money", () => {
  it("parses and formats paise without storing rupee floats", () => {
    const amount = parseMoney("1,234.56".replace(",", ""));
    expect(amount).toBe(123456);
    expect(formatMoney(amount)).toContain("1,234.56");
  });
  it("rejects malformed or negative amounts", () => {
    expect(() => parseMoney("-1")).toThrow(InvalidAmountError);
    expect(() => parseMoney("1.234")).toThrow(InvalidAmountError);
  });
});
