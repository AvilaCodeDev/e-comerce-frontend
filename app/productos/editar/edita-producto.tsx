"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, type ArticuloDetalle } from "@/lib/api-client";
import { buildModificaArticulo, validateDatosArticulo, type AltaArticuloErrors } from "@/lib/articulos";
import { portadaSrc } from "@/lib/portadas";
import { readBase64, validatePhoto } from "@/lib/registro";
import { CameraIcon, ChevronLeft, ImageIcon } from "../../_components/icons";
import { Screen, card, inputBase, inputClass, primaryButton } from "../../_components/screen";

const label = "text-sm font-medium";
const errorText = "text-[13px] text-red-400";
const mensaje = (e: unknown) => (e instanceof Error ? e.message : "Error del servidor");

export function EditaProducto() {
  const router = useRouter();
  const idParam = useSearchParams().get("id");
  const idArticulo = idParam && /^\d+$/.test(idParam) ? Number(idParam) : null;

  const [articulo, setArticulo] = useState<ArticuloDetalle | null>(null);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState<AltaArticuloErrors>({});
  const [serverError, setServerError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  const load = useCallback(async () => {
    if (idArticulo === null) {
      setLoadError("No encontramos el producto.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      setArticulo(await api.consultaArticulo(idArticulo));
      setStatus("ready");
    } catch (e) {
      setLoadError(mensaje(e));
      setStatus("error");
    }
  }, [idArticulo]);

  useEffect(() => {
    // Carga inicial del Artículo.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  /** Aplica el cambio de fotos y vuelve a leer el Artículo, también si el cambio falló. */
  async function changePhotos(action: () => Promise<unknown>) {
    setPhotoError("");
    setPhotoBusy(true);
    try {
      await action();
    } catch (e) {
      setPhotoError(mensaje(e));
    }
    try {
      setArticulo(await api.consultaArticulo(idArticulo!));
    } catch (e) {
      setPhotoError(mensaje(e));
    } finally {
      setPhotoBusy(false);
    }
  }

  async function onPhotoChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validatePhoto(file);
    if (problem) {
      setPhotoError(problem);
      return;
    }
    await changePhotos(async () => api.agregaFoto(idArticulo!, await readBase64(file)));
  }

  async function onDelete() {
    if (busy || idArticulo === null) return;
    if (!window.confirm("¿Eliminar este producto? Se borrarán sus fotos y existencias.")) return;
    setBusy(true);
    setServerError("");
    try {
      await api.borraArticulo(idArticulo);
      router.push("/productos");
    } catch (e) {
      setServerError(mensaje(e));
      setBusy(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || idArticulo === null) return;
    const data = new FormData(event.currentTarget);
    const form = {
      nombre: String(data.get("nombre") ?? ""),
      descripcion: String(data.get("descripcion") ?? ""),
      precio: String(data.get("precio") ?? ""),
    };
    const found = validateDatosArticulo(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await api.modificaArticulo(buildModificaArticulo(idArticulo, form));
      router.push("/productos");
    } catch (e) {
      setServerError(mensaje(e));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <header className="grid h-16 grid-cols-[88px_1fr_88px] items-center border-b border-line px-2">
        <Link
          href="/productos"
          aria-label="Volver a productos"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-ink"
        >
          <ChevronLeft />
        </Link>
        <h1 className="text-center text-[17px] font-semibold">Editar producto</h1>
      </header>
      {status === "loading" && (
        <main className="flex flex-1 flex-col p-4">
          <p role="status" className="py-10 text-center text-sm text-muted">
            Cargando producto…
          </p>
        </main>
      )}
      {status === "error" && (
        <main className="flex flex-1 flex-col p-4">
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-muted">{loadError}</p>
            {idArticulo !== null && (
              <button
                type="button"
                onClick={() => void load()}
                className="h-11 cursor-pointer rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-ink"
              >
                Reintentar
              </button>
            )}
          </div>
        </main>
      )}
      {status === "ready" && articulo && (
        <form onSubmit={onSubmit} noValidate className="flex flex-1 flex-col">
          <main className="flex flex-1 flex-col gap-4 p-4">
            <section className={`${card} gap-3`}>
              <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold">Fotos del producto</h2>
                <p className="text-[13px] text-muted">
                  La primera es la portada · PNG o JPG, máx. 5 MB. Los cambios de fotos se aplican al instante.
                </p>
              </div>
              <ul className="grid grid-cols-3 gap-2">
                {articulo.fotos.map((f) => {
                  const src = portadaSrc(f.foto);
                  return (
                    <li
                      key={f.idFoto}
                      className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[10px] bg-thumb"
                    >
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt={`Foto de ${articulo.nombre}`} className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="text-faint" />
                      )}
                      <button
                        type="button"
                        onClick={() => void changePhotos(() => api.quitaFoto(articulo.idArticulo, f.idFoto))}
                        disabled={photoBusy}
                        aria-label="Quitar foto"
                        className="absolute right-1 top-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-bg/[0.88] text-ink disabled:opacity-50"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {articulo.fotos.length === 0 && <p className="text-[13px] text-muted">Este producto no tiene fotos.</p>}
              <label
                htmlFor="e-image"
                className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-[14px] text-sm font-semibold text-ink"
              >
                <CameraIcon className="text-accent" />
                {photoBusy ? "Procesando…" : "Agregar foto"}
              </label>
              <input
                id="e-image"
                type="file"
                accept="image/png,image/jpeg"
                disabled={photoBusy}
                onChange={(e) => void onPhotoChosen(e)}
                className="absolute h-px w-px opacity-0"
              />
              {photoError && <p role="alert" className={errorText}>{photoError}</p>}
            </section>
            <section className={`${card} gap-4`}>
              <h2 className="text-base font-semibold">Información general</h2>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="e-name" className={label}>Nombre del producto</label>
                <input
                  id="e-name"
                  name="nombre"
                  type="text"
                  defaultValue={articulo.nombre}
                  aria-describedby={errors.nombre ? "e-name-error" : undefined}
                  className={inputClass}
                />
                {errors.nombre && <p id="e-name-error" role="alert" className={errorText}>{errors.nombre}</p>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="e-desc" className={label}>Descripción</label>
                <textarea
                  id="e-desc"
                  name="descripcion"
                  rows={4}
                  defaultValue={articulo.descripcion}
                  aria-describedby={errors.descripcion ? "e-desc-error" : undefined}
                  className="h-[110px] resize-y rounded-xl border border-line-strong bg-field px-[14px] py-3 text-base leading-[1.45] text-ink"
                />
                {errors.descripcion && <p id="e-desc-error" role="alert" className={errorText}>{errors.descripcion}</p>}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="e-price" className={label}>Precio (MXN)</label>
                <div className="relative flex items-center">
                  <span aria-hidden="true" className="absolute left-[14px] text-base text-muted">$</span>
                  <input
                    id="e-price"
                    name="precio"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    defaultValue={articulo.precio}
                    aria-describedby={errors.precio ? "e-price-error" : undefined}
                    className={`w-full ${inputBase} pl-7 pr-3`}
                  />
                </div>
                {errors.precio && <p id="e-price-error" role="alert" className={errorText}>{errors.precio}</p>}
              </div>
            </section>
          </main>
          <div className="barra-inferior sticky bottom-0 flex flex-col gap-2 border-t border-line bg-nav px-4 py-3">
            {serverError && <p role="alert" className={errorText}>{serverError}</p>}
            <button
              type="submit"
              disabled={busy}
              className={`h-[52px] w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${primaryButton}`}
            >
              {busy ? "Guardando…" : "Guardar cambios"}
            </button>
            <button
              type="button"
              onClick={() => void onDelete()}
              disabled={busy}
              className="h-11 w-full cursor-pointer rounded-xl border border-line-strong bg-surface text-sm font-medium text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Eliminar producto
            </button>
          </div>
        </form>
      )}
    </Screen>
  );
}
