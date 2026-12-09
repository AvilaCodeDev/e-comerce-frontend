import { describe, expect, it } from "vitest";
import { buildAltaArticulo, buildModificaArticulo, validateDatosArticulo } from "./articulos";
import { validateArticulo } from "./articulos";

const base = {
  nombre: "  Taza mate ",
  descripcion: " Cerámica ",
  precio: "289.50",
  cantidad: "12",
  foto: "AAAA",
};

describe("buildAltaArticulo", () => {
  it("arma el cuerpo con números y la foto en una lista", () => {
    expect(buildAltaArticulo(base)).toEqual({
      nombre: "Taza mate",
      descripcion: "Cerámica",
      precio: 289.5,
      cantidad: 12,
      fotos: ["AAAA"],
    });
  });
});

describe("validateArticulo", () => {
  it("acepta un formulario válido", () => {
    expect(validateArticulo(base)).toEqual({});
  });

  it("exige nombre y descripción, con sus máximos", () => {
    expect(validateArticulo({ ...base, nombre: " " }).nombre).toBeDefined();
    expect(validateArticulo({ ...base, nombre: "a".repeat(101) }).nombre).toBeDefined();
    expect(validateArticulo({ ...base, nombre: "a".repeat(100) }).nombre).toBeUndefined();
    expect(validateArticulo({ ...base, descripcion: "" }).descripcion).toBeDefined();
    expect(validateArticulo({ ...base, descripcion: "a".repeat(501) }).descripcion).toBeDefined();
    expect(validateArticulo({ ...base, descripcion: "a".repeat(500) }).descripcion).toBeUndefined();
  });

  it("precio: ≥ 0 y máximo dos decimales", () => {
    for (const precio of ["", "-1", "abc", "1.234"]) {
      expect(validateArticulo({ ...base, precio }).precio, precio).toBeDefined();
    }
    for (const precio of ["0", "10", "10.5", "10.55"]) {
      expect(validateArticulo({ ...base, precio }).precio, precio).toBeUndefined();
    }
  });

  it("existencias: entero ≥ 0", () => {
    for (const cantidad of ["", "-1", "1.5", "x"]) {
      expect(validateArticulo({ ...base, cantidad }).cantidad, cantidad).toBeDefined();
    }
    expect(validateArticulo({ ...base, cantidad: "0" }).cantidad).toBeUndefined();
  });

  it("la foto es obligatoria", () => {
    expect(validateArticulo({ ...base, foto: undefined }).foto).toBeDefined();
  });
});

describe("validateDatosArticulo", () => {
  it("no exige existencias ni foto", () => {
    expect(validateDatosArticulo({ nombre: "Taza", descripcion: "Mate", precio: "10" })).toEqual({});
  });

  it("valida nombre, descripción y precio", () => {
    const errors = validateDatosArticulo({ nombre: " ", descripcion: "", precio: "-1" });
    expect(Object.keys(errors).sort()).toEqual(["descripcion", "nombre", "precio"]);
  });
});

describe("buildModificaArticulo", () => {
  it("arma el cuerpo con el id, texto recortado y precio numérico", () => {
    expect(
      buildModificaArticulo(7, { nombre: " Taza ", descripcion: " Mate ", precio: "289.50" }),
    ).toEqual({ idArticulo: 7, nombre: "Taza", descripcion: "Mate", precio: 289.5 });
  });
});
