import { describe, expect, it } from "vitest";
import { formatMxn } from "./moneda";

describe("formatMxn", () => {
  it("usa signo de pesos, separador de miles y dos decimales", () => {
    expect(formatMxn(1499)).toBe("$1,499.00");
    expect(formatMxn(289)).toBe("$289.00");
  });

  it("conserva centavos", () => {
    expect(formatMxn(1150.5)).toBe("$1,150.50");
  });

  it("formatea cero", () => {
    expect(formatMxn(0)).toBe("$0.00");
  });
});
