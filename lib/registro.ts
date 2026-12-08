const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export function splitApellidos(apellidos: string): {
  apellidoPaterno: string;
  apellidoMaterno?: string;
} {
  const [apellidoPaterno = "", ...resto] = apellidos.trim().split(/\s+/);
  return resto.length ? { apellidoPaterno, apellidoMaterno: resto.join(" ") } : { apellidoPaterno };
}

export type RegistroForm = {
  nombre: string;
  apellidos: string;
  email: string;
  telefono: string;
  fechaNacimiento: string;
  password: string;
  foto?: string;
};

export function buildAltaUsuario(form: RegistroForm) {
  const telefono = form.telefono.replace(/\D/g, "");
  return {
    email: form.email,
    password: form.password,
    nombre: form.nombre,
    ...splitApellidos(form.apellidos),
    fechaNacimiento: form.fechaNacimiento,
    ...(telefono && { telefono: Number(telefono) }),
    ...(form.foto && { foto: form.foto }),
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
