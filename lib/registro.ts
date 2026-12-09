import type { Perfil } from "./api-client";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Valores de los campos de datos personales tal como los captura un formulario. */
export type DatosPersonales = {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string;
  telefono: string;
  genero: string;
};

export type RegistroForm = DatosPersonales & {
  email: string;
  password: string;
  foto?: string;
};

/** Cuerpo común de alta y modificación: los opcionales vacíos no se envían. */
function cuerpoDatosPersonales(d: DatosPersonales) {
  const telefono = d.telefono.replace(/\D/g, "");
  const apellidoMaterno = d.apellidoMaterno.trim();
  return {
    nombre: d.nombre,
    apellidoPaterno: d.apellidoPaterno,
    ...(apellidoMaterno && { apellidoMaterno }),
    fechaNacimiento: d.fechaNacimiento,
    ...(telefono && { telefono: Number(telefono) }),
    ...(d.genero && { genero: d.genero }),
  };
}

export function buildAltaUsuario(form: RegistroForm) {
  return {
    email: form.email,
    password: form.password,
    ...cuerpoDatosPersonales(form),
    ...(form.foto && { foto: form.foto }),
  };
}

export const buildModificaUsuario = cuerpoDatosPersonales;

/** Perfil del servidor (con nulos) a valores de formulario (siempre texto). */
export function perfilADatos(perfil: Perfil): DatosPersonales {
  return {
    nombre: perfil.nombre,
    apellidoPaterno: perfil.apellidoPaterno,
    apellidoMaterno: perfil.apellidoMaterno ?? "",
    fechaNacimiento: perfil.fechaNacimiento,
    telefono: perfil.telefono == null ? "" : String(perfil.telefono),
    genero: perfil.genero ?? "",
  };
}

export function validatePhoto(file: Pick<File, "type" | "size">): string | null {
  if (file.type !== "image/png" && file.type !== "image/jpeg") {
    return "La foto debe ser PNG o JPG.";
  }
  if (file.size > MAX_PHOTO_BYTES) return "La foto no debe pesar más de 5 MB.";
  return null;
}

/** Lee el archivo como Base64 sin el prefijo `data:`. */
export function readBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** El servidor guarda la foto sin tipo MIME: PNG se reconoce por su firma, el resto se sirve como JPEG. */
export function fotoDataUrl(base64: string | null): string {
  if (!base64) return "";
  const tipo = base64.startsWith("iVBOR") ? "png" : "jpeg";
  return `data:image/${tipo};base64,${base64}`;
}
