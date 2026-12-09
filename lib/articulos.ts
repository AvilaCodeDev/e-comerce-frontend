const MAX_NOMBRE = 100;
const MAX_DESCRIPCION = 500;

export type AltaArticuloForm = {
  nombre: string;
  descripcion: string;
  precio: string;
  cantidad: string;
  foto?: string;
};

export type AltaArticuloErrors = Partial<Record<keyof AltaArticuloForm, string>>;

export function buildAltaArticulo(form: Required<AltaArticuloForm>) {
  return {
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim(),
    precio: Number(form.precio),
    cantidad: Number(form.cantidad),
    fotos: [form.foto],
  };
}

export type DatosArticuloForm = Pick<AltaArticuloForm, "nombre" | "descripcion" | "precio">;

/** Refleja las reglas del backend para los datos que también se pueden modificar. */
export function validateDatosArticulo(form: DatosArticuloForm): AltaArticuloErrors {
  const errors: AltaArticuloErrors = {};
  const nombre = form.nombre.trim();
  const descripcion = form.descripcion.trim();

  if (!nombre) errors.nombre = "Escribe el nombre del producto.";
  else if (nombre.length > MAX_NOMBRE) errors.nombre = `El nombre no debe pasar de ${MAX_NOMBRE} caracteres.`;

  if (!descripcion) errors.descripcion = "Escribe una descripción.";
  else if (descripcion.length > MAX_DESCRIPCION) {
    errors.descripcion = `La descripción no debe pasar de ${MAX_DESCRIPCION} caracteres.`;
  }

  if (!/^\d+(\.\d{1,2})?$/.test(form.precio.trim())) {
    errors.precio = "El precio debe ser 0 o más, con máximo dos decimales.";
  }
  return errors;
}

export function buildModificaArticulo(idArticulo: number, form: DatosArticuloForm) {
  return {
    idArticulo,
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim(),
    precio: Number(form.precio),
  };
}

/** Alta: además de los datos generales exige existencias y la foto. */
export function validateArticulo(form: AltaArticuloForm): AltaArticuloErrors {
  const errors = validateDatosArticulo(form);
  if (!/^\d+$/.test(form.cantidad.trim())) {
    errors.cantidad = "Las existencias deben ser un número entero de 0 o más.";
  }
  if (!form.foto) errors.foto = "Agrega una foto del producto.";
  return errors;
}
