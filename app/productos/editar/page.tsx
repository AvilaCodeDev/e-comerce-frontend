import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireSession } from "../../_components/require-session";
import { EditaProducto } from "./edita-producto";

export const metadata: Metadata = { title: "Editar producto" };

export default function EditarProductoPage() {
  return (
    <RequireSession>
      <Suspense>
        <EditaProducto />
      </Suspense>
    </RequireSession>
  );
}
