import type { Metadata } from "next";
import { RequireSession } from "../_components/require-session";
import { Carrito } from "./carrito";

export const metadata: Metadata = { title: "Carrito de compras" };

export default function CarritoPage() {
  return (
    <RequireSession>
      <Carrito />
    </RequireSession>
  );
}
