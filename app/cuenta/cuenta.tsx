"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { portadaSrc } from "@/lib/portadas";
import { buildModificaUsuario, perfilADatos, readBase64, type DatosPersonales } from "@/lib/registro";
import { CamposDatosPersonales, leeDatosPersonales } from "../_components/datos-personales";
import { ChevronLeft } from "../_components/icons";
import { LogoutButton } from "../_components/logout-button";
import { PhotoPicker } from "../_components/photo-picker";
import { primaryButton, Screen } from "../_components/screen";

const mensaje = (e: unknown) => (e instanceof Error ? e.message : "Error del servidor");

export function Cuenta() {
  const router = useRouter();
  const [datos, setDatos] = useState<DatosPersonales | null>(null);
  const [email, setEmail] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const perfil = await api.consultaUsuario();
      setEmail(perfil.email);
      setFotoUrl(perfil.foto ? (portadaSrc(perfil.foto) ?? "") : "");
      setDatos(perfilADatos(perfil));
      setStatus("ready");
    } catch (e) {
      setLoadError(mensaje(e));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // Carga inicial del perfil del Usuario.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nuevos = leeDatosPersonales(new FormData(event.currentTarget));
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await api.modificaUsuario(buildModificaUsuario(nuevos));
      setDatos(nuevos);
      if (photo) {
        await api.modificaFoto(await readBase64(photo));
        setPhoto(null);
      }
      setSaved(true);
    } catch (e) {
      setError(mensaje(e));
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount() {
    if (!window.confirm("¿Eliminar tu cuenta? Se vaciará tu carrito y no podrás recuperarla.")) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api.eliminaUsuario();
      router.replace("/");
    } catch (e) {
      setDeleteError(mensaje(e));
      setDeleting(false);
    }
  }

  return (
    <Screen>
      <header className="flex h-16 items-center gap-1 border-b border-line pl-2 pr-4">
        <Link
          href="/productos"
          aria-label="Volver a productos"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-xl text-ink"
        >
          <ChevronLeft />
        </Link>
        <h1 className="flex-1 font-display text-[20px] font-semibold tracking-[-0.01em]">
          Mi cuenta
        </h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4">
        {status === "loading" && (
          <p role="status" className="py-10 text-center text-sm text-muted">
            Cargando tus datos…
          </p>
        )}
        {status === "error" && (
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-muted">{loadError}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="h-11 cursor-pointer rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-ink"
            >
              Reintentar
            </button>
          </div>
        )}
        {status === "ready" && datos && (
          <form onSubmit={onSubmit} className="flex flex-col gap-[14px]">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">Correo electrónico</span>
              <span className="text-[15px] text-muted">{email}</span>
            </div>
            <PhotoPicker onChange={setPhoto} initialUrl={fotoUrl} optional={false} />
            <CamposDatosPersonales prefix="cta" defaults={datos} />
            {error && (
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>
            )}
            {saved && (
              <p role="status" className="text-sm font-medium text-accent">
                Tus datos se guardaron.
              </p>
            )}
            <button
              type="submit"
              disabled={saving}
              className={`mt-1.5 h-[52px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${primaryButton}`}
            >
              {saving ? "Guardando…" : "Guardar cambios"}
            </button>
          </form>
        )}
        {deleteError && (
          <p role="alert" className="text-sm text-red-400">
            {deleteError}
          </p>
        )}
        <button
          type="button"
          onClick={() => void deleteAccount()}
          disabled={deleting}
          className="mt-auto flex h-12 cursor-pointer items-center justify-center rounded-xl border border-line-strong bg-surface text-[15px] font-medium text-red-400 disabled:opacity-60"
        >
          {deleting ? "Eliminando…" : "Eliminar cuenta"}
        </button>
        <LogoutButton className="flex flex h-12 items-center justify-center rounded-xl border border-line-strong bg-surface text-[15px] font-medium text-ink disabled:opacity-60" />
      </main>
    </Screen>
  );
}
