import type { Metadata } from "next";
import Link from "next/link";
import { Brand, ChevronLeft } from "../_components/icons";
import { Screen } from "../_components/screen";
import { RegistroForm } from "./registro-form";

export const metadata: Metadata = { title: "Registro" };

export default function RegistroPage() {
  return (
    <Screen className="px-6 pb-8 pt-5">
      <div className="-ml-[10px] flex items-center gap-2">
        <Link
          href="/"
          aria-label="Volver a iniciar sesión"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-ink"
        >
          <ChevronLeft />
        </Link>
        <Brand />
      </div>
      <div className="mt-6 flex flex-col gap-2">
        <h1 className="font-display text-[30px] font-semibold leading-[1.2] tracking-[-0.02em]">
          Crea tu cuenta
        </h1>
        <p className="text-[15px] leading-[1.5] text-muted">
          Completa tus datos para empezar a comprar.
        </p>
      </div>
      <RegistroForm />
      <p className="mt-auto pt-5 text-center text-sm text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href="/" className="font-semibold text-accent underline">
          Inicia sesión
        </Link>
      </p>
    </Screen>
  );
}
