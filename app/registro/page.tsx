import type { Metadata } from "next";
import Link from "next/link";
import { Brand, ChevronLeft } from "../_components/icons";
import { Screen, inputBase, inputClass, primaryButton } from "../_components/screen";
import { PhotoPicker } from "./photo-picker";

export const metadata: Metadata = { title: "Registro" };

const field = "flex min-w-0 flex-1 basis-0 flex-col gap-1.5";
const label = "text-sm font-medium";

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
      <form className="mt-6 flex flex-col gap-[14px]">
        <PhotoPicker />
        <div className="flex gap-3">
          <div className={field}>
            <label htmlFor="reg-name" className={label}>Nombre</label>
            <input
              id="reg-name"
              type="text"
              placeholder="Ana"
              autoComplete="given-name"
              className={`w-full ${inputClass}`}
            />
          </div>
          <div className={field}>
            <label htmlFor="reg-last" className={label}>Apellidos</label>
            <input
              id="reg-last"
              type="text"
              placeholder="Martínez"
              autoComplete="family-name"
              className={`w-full ${inputClass}`}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-email" className={label}>Correo electrónico</label>
          <input
            id="reg-email"
            type="email"
            placeholder="nombre@correo.com"
            autoComplete="email"
            className={inputClass}
          />
        </div>
        <div className="flex gap-3">
          <div className={field}>
            <label htmlFor="reg-phone" className={label}>Teléfono</label>
            <div className="relative flex items-center">
              <span aria-hidden="true" className="absolute left-[14px] text-base text-muted">
                +52
              </span>
              <input
                id="reg-phone"
                type="tel"
                inputMode="tel"
                placeholder="55 1234 5678"
                autoComplete="tel-national"
                className={`w-full ${inputBase} pl-[50px] pr-3`}
              />
            </div>
          </div>
          <div className={field}>
            <label htmlFor="reg-birth" className={label}>Fecha de nacimiento</label>
            <input
              id="reg-birth"
              type="date"
              autoComplete="bday"
              className={`w-full ${inputBase} px-3`}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-pass" className={label}>Contraseña</label>
          <input
            id="reg-pass"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            aria-describedby="reg-pass-hint"
            className={inputClass}
          />
          <p id="reg-pass-hint" className="text-[13px] leading-[1.4] text-muted">
            Mínimo 8 caracteres, con al menos una mayúscula y un número.
          </p>
        </div>
        <div className="flex items-start gap-[10px]">
          <input
            id="reg-terms"
            type="checkbox"
            className="m-0 h-5 w-5 flex-none accent-accent"
          />
          <label htmlFor="reg-terms" className="text-sm leading-[1.45] text-soft">
            Acepto los{" "}
            <a href="#" className="text-accent underline">Términos y condiciones</a>{" "}
            y el{" "}
            <a href="#" className="text-accent underline">Aviso de privacidad</a>.
          </label>
        </div>
        <Link href="/productos" className={`mt-1.5 h-[52px] ${primaryButton}`}>
          Crear cuenta
        </Link>
      </form>
      <p className="mt-auto pt-5 text-center text-sm text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href="/" className="font-semibold text-accent underline">
          Inicia sesión
        </Link>
      </p>
    </Screen>
  );
}
