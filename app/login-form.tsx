"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api-client";
import { session } from "@/lib/session";
import { inputClass, primaryButton } from "./_components/screen";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session.getToken()) {
      router.replace("/productos");
      return;
    }
    // localStorage solo existe en el navegador: se lee tras hidratar el cascarón estático.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpired(session.takeExpiredNotice());
  }, [router]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setExpired(false);
    try {
      await api.login(email, password);
      router.push("/productos");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Error del servidor");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      {expired && (
        <p role="status" className="text-sm text-muted">
          Tu sesión expiró. Inicia sesión de nuevo.
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="login-email" className="text-sm font-medium">
          Correo electrónico
        </label>
        <input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          className={inputClass}
        />
      </div>
      <div className="flex min-h-7 items-center gap-[10px]">
        <input id="login-remember" type="checkbox" className="m-0 h-5 w-5 accent-accent" />
        <label htmlFor="login-remember" className="text-sm text-soft">
          Recordarme en este dispositivo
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
        className={`mt-2 h-[52px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${primaryButton}`}
      >
        {busy ? "Iniciando…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
