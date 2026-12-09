import { describe, expect, it } from "vitest";
import { buildAltaUsuario, buildModificaUsuario, fotoDataUrl, perfilADatos, validatePhoto } from "./registro";

describe("buildAltaUsuario", () => {
  const base = {
    nombre: "Ana",
    apellidoPaterno: "Martínez",
    apellidoMaterno: "López",
    genero: "F",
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
      genero: "F",
      fechaNacimiento: "2000-05-01",
      telefono: 5512345678,
      foto: "AAAA",
    });
  });

  it("omite los opcionales vacíos", () => {
    const body = buildAltaUsuario({
      ...base,
      apellidoMaterno: " ",
      genero: "",
      telefono: "",
      foto: undefined,
    });
    expect(body).not.toHaveProperty("apellidoMaterno");
    expect(body).not.toHaveProperty("genero");
    expect(body).not.toHaveProperty("telefono");
    expect(body).not.toHaveProperty("foto");
  });
});

describe("buildModificaUsuario", () => {
  const datos = {
    nombre: "Ana",
    apellidoPaterno: "Martínez",
    apellidoMaterno: "",
    genero: "M",
    telefono: "55 1234 5678",
    fechaNacimiento: "2000-05-01",
  };

  it("envía solo los datos editables del perfil", () => {
    expect(buildModificaUsuario(datos)).toEqual({
      nombre: "Ana",
      apellidoPaterno: "Martínez",
      genero: "M",
      fechaNacimiento: "2000-05-01",
      telefono: 5512345678,
    });
  });
});

describe("perfilADatos", () => {
  it("convierte el perfil del servidor en valores de formulario", () => {
    expect(
      perfilADatos({
        email: "ana@correo.com",
        nombre: "Ana",
        apellidoPaterno: "Martínez",
        apellidoMaterno: null,
        fechaNacimiento: "2000-05-01",
        telefono: 5512345678,
        genero: null,
        foto: null,
      }),
    ).toEqual({
      nombre: "Ana",
      apellidoPaterno: "Martínez",
      apellidoMaterno: "",
      fechaNacimiento: "2000-05-01",
      telefono: "5512345678",
      genero: "",
    });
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

describe("fotoDataUrl", () => {
  it("sin foto devuelve cadena vacía", () => {
    expect(fotoDataUrl(null)).toBe("");
  });

  it("detecta PNG por su firma", () => {
    expect(fotoDataUrl("iVBORw0KGgo=")).toBe("data:image/png;base64,iVBORw0KGgo=");
  });

  it("cualquier otra imagen se trata como JPEG", () => {
    expect(fotoDataUrl("/9j/4AAQ")).toBe("data:image/jpeg;base64,/9j/4AAQ");
  });
});
