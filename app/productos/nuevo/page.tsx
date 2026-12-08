import type { Metadata } from "next";
import { RequireSession } from "../../_components/require-session";
import { AltaProducto } from "./alta-producto";

export const metadata: Metadata = { title: "Alta de producto" };

export default function NuevoProductoPage() {
  return (
    <RequireSession>
      <AltaProducto />
    </RequireSession>
  );
}
