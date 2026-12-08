import type { Metadata } from "next";
import Link from "next/link";
import { Brand, LogoMark } from "./_components/icons";
import { Screen } from "./_components/screen";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Inicio de sesión" };

const tiles = ["bg-field", "bg-accent", "bg-[#26282d]", "bg-field", "bg-[#2f3137]", "bg-field"];

export default function LoginPage() {
  return (
    <Screen className="px-6 pb-8 pt-6">
      <div className="flex items-center gap-[10px]">
        <LogoMark />
        <Brand />
      </div>
      <div
        aria-hidden="true"
        className="mt-10 grid w-[216px] grid-cols-6 gap-2"
      >
        {tiles.map((bg, i) => (
          <div key={i} className={`aspect-square rounded-lg ${bg}`} />
        ))}
      </div>
      <div className="mt-7 flex flex-col gap-2">
        <h1 className="font-display text-[30px] font-semibold leading-[1.2] tracking-[-0.02em]">
          Inicia sesión
        </h1>
        <p className="text-[15px] leading-[1.5] text-muted">
          Bienvenido de nuevo. Ingresa tus datos para continuar.
        </p>
      </div>
      <LoginForm />
      <p className="mt-auto pt-5 text-center text-sm text-muted">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-accent underline">
          Crear cuenta
        </Link>
      </p>
    </Screen>
  );
}
