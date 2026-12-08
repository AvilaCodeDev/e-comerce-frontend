import type { Metadata } from "next";
import { RequireSession } from "../_components/require-session";
import { Catalogo } from "./catalogo";

export const metadata: Metadata = { title: "Listado de productos" };

export default function ProductosPage() {
  return (
    <RequireSession>
      <Catalogo />
    </RequireSession>
  );
}
