import type { Metadata } from "next";
import Link from "next/link";
import { Brand, LogoMark } from "./_components/icons";
import { Screen, inputClass, primaryButton } from "./_components/screen";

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
      <form className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="text-sm font-medium">
            Correo electrónico
          </label>
          <input
            id="login-email"
            type="email"
            placeholder="nombre@correo.com"
            autoComplete="email"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="login-pass" className="text-sm font-medium">
              Contraseña
            </label>
            <a href="#" className="text-[13px] font-medium text-accent underline">
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <input
            id="login-pass"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
        <div className="flex min-h-7 items-center gap-[10px]">
          <input
            id="login-remember"
            type="checkbox"
            className="m-0 h-5 w-5 accent-accent"
          />
          <label htmlFor="login-remember" className="text-sm text-soft">
            Recordarme en este dispositivo
          </label>
        </div>
        <Link href="/productos" className={`mt-2 h-[52px] ${primaryButton}`}>
          Iniciar sesión
        </Link>
      </form>
      <p className="mt-auto pt-5 text-center text-sm text-muted">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-accent underline">
          Crear cuenta
        </Link>
      </p>
    </Screen>
  );
}
