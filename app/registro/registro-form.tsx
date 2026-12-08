"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, api } from "@/lib/api-client";
import { buildAltaUsuario, readBase64 } from "@/lib/registro";
import { inputBase, inputClass, primaryButton } from "../_components/screen";
import { PhotoPicker } from "./photo-picker";

const field = "flex min-w-0 flex-1 basis-0 flex-col gap-1.5";
const label = "text-sm font-medium";

export function RegistroForm() {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    setBusy(true);
    setError(null);
    try {
      const foto = photo ? await readBase64(photo) : undefined;
      await api.registraUsuario(
        buildAltaUsuario({
          nombre: text("nombre"),
          apellidos: text("apellidos"),
          email: text("email"),
          telefono: text("telefono"),
          fechaNacimiento: text("fechaNacimiento"),
          password: text("password"),
          foto,
        }),
      );
      router.push("/productos");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo completar el registro");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-[14px]">
      <PhotoPicker onChange={setPhoto} />
      <div className="flex gap-3">
        <div className={field}>
          <label htmlFor="reg-name" className={label}>Nombre</label>
          <input
            id="reg-name"
            name="nombre"
            type="text"
            required
            placeholder="Ana"
            autoComplete="given-name"
            className={`w-full ${inputClass}`}
          />
        </div>
        <div className={field}>
          <label htmlFor="reg-last" className={label}>Apellidos</label>
          <input
            id="reg-last"
            name="apellidos"
            type="text"
            required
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
          name="email"
          type="email"
          required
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
              name="telefono"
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
            name="fechaNacimiento"
            type="date"
            required
            autoComplete="bday"
            className={`w-full ${inputBase} px-3`}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="reg-pass" className={label}>Contraseña</label>
        <input
          id="reg-pass"
          name="password"
          type="password"
          required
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
          required
          className="m-0 h-5 w-5 flex-none accent-accent"
        />
        <label htmlFor="reg-terms" className="text-sm leading-[1.45] text-soft">
          Acepto los{" "}
          <a href="#" className="text-accent underline">Términos y condiciones</a>{" "}
          y el{" "}
          <a href="#" className="text-accent underline">Aviso de privacidad</a>.
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={`mt-1.5 h-[52px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${primaryButton}`}
      >
        {busy ? "Creando cuenta…" : "Crear cuenta"}
      </button>
    </form>
  );
}
