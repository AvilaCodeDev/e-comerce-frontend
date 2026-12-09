import type { Metadata } from "next";
import { RequireSession } from "../_components/require-session";
import { Cuenta } from "./cuenta";

export const metadata: Metadata = { title: "Mi cuenta" };

export default function CuentaPage() {
  return (
    <RequireSession>
      <Cuenta />
    </RequireSession>
  );
}
