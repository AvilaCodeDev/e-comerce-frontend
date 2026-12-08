import { describe, expect, it } from "vitest";
import { buildAltaUsuario, splitApellidos, validatePhoto } from "./registro";

describe("splitApellidos", () => {
  it("una palabra: solo paterno", () => {
    expect(splitApellidos("Martínez")).toEqual({ apellidoPaterno: "Martínez" });
  });

  it("primera palabra paterno, el resto materno", () => {
    expect(splitApellidos("Martínez López")).toEqual({
      apellidoPaterno: "Martínez",
      apellidoMaterno: "López",
    });
    expect(splitApellidos("  de la   Cruz Ruiz ")).toEqual({
      apellidoPaterno: "de",
      apellidoMaterno: "la Cruz Ruiz",
    });
  });
});

describe("buildAltaUsuario", () => {
  const base = {
    nombre: "Ana",
    apellidos: "Martínez López",
    email: "ana@correo.com",
    telefono: "55 1234 5678",
    fechaNacimiento: "2000-05-01",
    password: "Secreta123",
    foto: "AAAA",
  };

  it("arma el cuerpo con teléfono numérico sin prefijo ni espacios", () => {
    expect(buildAltaUsuario(base)).toEqual({
      email: "ana@correo.com",
      password: "Secreta123",
      nombre: "Ana",
      apellidoPaterno: "Martínez",
      apellidoMaterno: "López",
      fechaNacimiento: "2000-05-01",
      telefono: 5512345678,
      foto: "AAAA",
    });
  });

  it("omite los opcionales vacíos", () => {
    const body = buildAltaUsuario({ ...base, apellidos: "Martínez", telefono: "", foto: undefined });
    expect(body).not.toHaveProperty("apellidoMaterno");
    expect(body).not.toHaveProperty("telefono");
    expect(body).not.toHaveProperty("foto");
  });
});

describe("validatePhoto", () => {
  const file = (type: string, size: number) => ({ type, size }) as File;

  it("acepta PNG y JPG de hasta 5 MB", () => {
    expect(validatePhoto(file("image/png", 5 * 1024 * 1024))).toBeNull();
    expect(validatePhoto(file("image/jpeg", 100))).toBeNull();
  });

  it("rechaza otros tipos", () => {
    expect(validatePhoto(file("image/gif", 100))).toMatch(/PNG o JPG/);
  });

  it("rechaza más de 5 MB", () => {
    expect(validatePhoto(file("image/png", 5 * 1024 * 1024 + 1))).toMatch(/5 MB/);
  });
});
