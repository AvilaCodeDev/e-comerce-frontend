import type { Metadata } from "next";
import { AltaProducto } from "./alta-producto";

export const metadata: Metadata = { title: "Alta de producto" };

export default function NuevoProductoPage() {
  return <AltaProducto />;
}
