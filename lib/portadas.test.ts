import { describe, expect, it } from "vitest";
import { createLimiter, portadaSrc } from "./portadas";

describe("portadaSrc", () => {
  it("infiere PNG por la cabecera del Base64", () => {
    expect(portadaSrc("iVBORw0KGgoAAAANS")).toBe("data:image/png;base64,iVBORw0KGgoAAAANS");
  });

  it("infiere JPG por la cabecera del Base64", () => {
    expect(portadaSrc("/9j/4AAQSkZJRg")).toBe("data:image/jpeg;base64,/9j/4AAQSkZJRg");
  });

  it("devuelve null si el tipo no es PNG ni JPG", () => {
    expect(portadaSrc("R0lGODlh")).toBeNull();
    expect(portadaSrc("")).toBeNull();
  });
});

describe("createLimiter", () => {
  it("nunca ejecuta más tareas simultáneas que el tope y respeta el orden", async () => {
    const limit = createLimiter(2);
    let active = 0;
    let peak = 0;
    const order: number[] = [];
    const task = (n: number) =>
      limit(async () => {
        order.push(n);
        active++;
        peak = Math.max(peak, active);
        await new Promise((r) => setTimeout(r, 5));
        active--;
        return n;
      });

    const results = await Promise.all([1, 2, 3, 4, 5].map(task));

    expect(results).toEqual([1, 2, 3, 4, 5]);
    expect(peak).toBe(2);
    expect(order).toEqual([1, 2, 3, 4, 5]);
  });

  it("libera el cupo cuando una tarea falla", async () => {
    const limit = createLimiter(1);
    const fail = limit(() => Promise.reject(new Error("x")));
    const ok = limit(async () => "ok");
    await expect(fail).rejects.toThrow("x");
    await expect(ok).resolves.toBe("ok");
  });
});
