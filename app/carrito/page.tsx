import type { Metadata } from "next";
import { Carrito } from "./carrito";

export const metadata: Metadata = { title: "Carrito de compras" };

export default function CarritoPage() {
  return <Carrito />;
}
