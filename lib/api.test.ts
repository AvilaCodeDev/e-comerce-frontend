import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("apiUrl", () => {
  it("usa /api como base por defecto", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const { apiUrl } = await import("./api");
    expect(apiUrl("/articulos")).toBe("/api/articulos");
  });

  it("usa la base configurada sin duplicar barras", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://tienda.test/api/");
    const { apiUrl } = await import("./api");
    expect(apiUrl("/articulos")).toBe("https://tienda.test/api/articulos");
  });
});
