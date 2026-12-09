import { describe, expect, it, vi } from "vitest";
import { calculaTotales, quitaUno, totalRenglon } from "./carrito";

const r = (idArticulo: number, precio: number, cantidad: number) => ({
  idArticulo,
  nombre: `A${idArticulo}`,
  precio,
  cantidad,
});

describe("calculaTotales", () => {
  it("Carrito vacío: todo en cero", () => {
    expect(calculaTotales([])).toEqual({ articulos: 0, subtotal: 0, total: 0, iva: 0 });
  });

  it("suma renglones y desglosa el IVA incluido (16 %)", () => {
    expect(calculaTotales([r(1, 1499, 1), r(2, 289, 2)])).toEqual({
      articulos: 3,
      subtotal: 2077,
      total: 2077,
      iva: 286.48,
    });
  });

  it("redondea a centavos", () => {
    expect(calculaTotales([r(1, 0.1, 3)]).subtotal).toBe(0.3);
  });
});

describe("totalRenglon", () => {
  it("precio por cantidad", () => {
    expect(totalRenglon(r(1, 289.5, 2))).toBe(579);
  });
});

describe("quitaUno", () => {
  const ops = () => ({
    quitaDelCarrito: vi.fn().mockResolvedValue(undefined),
    agregaAlCarrito: vi.fn().mockResolvedValue(undefined),
  });

  it("con cantidad 1 equivale a eliminar", async () => {
    const api = ops();
    await quitaUno(api, r(5, 10, 1));
    expect(api.quitaDelCarrito).toHaveBeenCalledWith(5);
    expect(api.agregaAlCarrito).not.toHaveBeenCalled();
  });

  it("con cantidad n quita el renglón y agrega n − 1", async () => {
    const api = ops();
    await quitaUno(api, r(5, 10, 3));
    expect(api.quitaDelCarrito).toHaveBeenCalledWith(5);
    expect(api.agregaAlCarrito).toHaveBeenCalledWith(5, 2);
  });

  it("no agrega si quitar falla", async () => {
    const api = ops();
    api.quitaDelCarrito.mockRejectedValue(new Error("x"));
    await expect(quitaUno(api, r(5, 10, 3))).rejects.toThrow("x");
    expect(api.agregaAlCarrito).not.toHaveBeenCalled();
  });
});
