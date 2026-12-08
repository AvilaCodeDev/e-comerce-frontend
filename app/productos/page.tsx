import type { Metadata } from "next";
import { Catalogo } from "./catalogo";

export const metadata: Metadata = { title: "Listado de productos" };

export default function ProductosPage() {
  return <Catalogo />;
}
