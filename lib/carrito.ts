import type { RenglonCarrito } from "./api-client";

const TASA_IVA = 0.16;
const redondea = (n: number) => Math.round(n * 100) / 100;

export function totalRenglon(r: RenglonCarrito): number {
  return redondea(r.precio * r.cantidad);
}

/** Los precios del servidor ya incluyen IVA: el total es la suma y el IVA se desglosa de ella. */
export function calculaTotales(renglones: RenglonCarrito[]) {
  const articulos = renglones.reduce((s, r) => s + r.cantidad, 0);
  const subtotal = redondea(renglones.reduce((s, r) => s + r.precio * r.cantidad, 0));
  const iva = redondea(subtotal - subtotal / (1 + TASA_IVA));
  return { articulos, subtotal, total: subtotal, iva };
}

type Operaciones = {
  agregaAlCarrito: (idArticulo: number, cantidad?: number) => Promise<unknown>;
  quitaDelCarrito: (idArticulo: number) => Promise<unknown>;
};

/** El backend no reduce cantidades: se quita el renglón y se vuelve a agregar con una unidad menos. */
export async function quitaUno(api: Operaciones, renglon: RenglonCarrito): Promise<void> {
  await api.quitaDelCarrito(renglon.idArticulo);
  if (renglon.cantidad > 1) await api.agregaAlCarrito(renglon.idArticulo, renglon.cantidad - 1);
}
