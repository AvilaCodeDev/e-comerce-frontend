"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api-client";
import { buildAltaArticulo, validateArticulo, type AltaArticuloErrors } from "@/lib/articulos";
import { readBase64, validatePhoto } from "@/lib/registro";
import { CameraIcon, ChevronLeft, ImageIcon } from "../../_components/icons";
import { Screen, card, inputBase, inputClass, primaryButton } from "../../_components/screen";

const label = "text-sm font-medium";
const errorText = "text-[13px] text-red-400";

export function AltaProducto() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [errors, setErrors] = useState<AltaArticuloErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  useEffect(() => () => URL.revokeObjectURL(photoUrl), [photoUrl]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = { nombre: name, descripcion: description, precio: price, cantidad: stock };
    const found = validateArticulo({ ...form, foto: photo ? "pendiente" : undefined });
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const foto = await readBase64(photo!);
      await api.altaArticulo(buildAltaArticulo({ ...form, foto }));
      router.push("/productos");
    } catch (e) {
      setServerError(e instanceof ApiError ? e.message : "No se pudo guardar el producto");
      setBusy(false);
    }
  }

  const n = parseFloat(price);
  const previewName = name.trim() || "Nombre del producto";
  const previewPrice =
    "$" +
    (isNaN(n) ? 0 : n).toLocaleString("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <Screen>
      <form id="alta-articulo" onSubmit={onSubmit} noValidate className="flex flex-1 flex-col">
      <header className="grid h-16 grid-cols-[88px_1fr_88px] items-center border-b border-line px-2">
        <Link
          href="/productos"
          aria-label="Volver a productos"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-ink"
        >
          <ChevronLeft />
        </Link>
        <h1 className="text-center text-[17px] font-semibold">Nuevo producto</h1>
        <Link
          href="/productos"
          className="flex h-11 items-center justify-self-end px-[10px] text-[15px] font-medium text-soft"
        >
          Cancelar
        </Link>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4">
        <section className={`${card} gap-3`}>
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold">Foto del producto</h2>
            <p className="text-[13px] text-muted">1 imagen · PNG o JPG, máx. 5 MB</p>
          </div>
          <label
            htmlFor="p-image"
            className="relative flex h-[180px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-[1.5px] border-dashed border-line-strong bg-field text-center"
          >
            {photoUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt="Foto del producto seleccionada"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <span className="absolute bottom-[10px] right-[10px] rounded-[10px] bg-bg/[0.88] px-3 py-2 text-[13px] font-semibold text-ink">
                  Cambiar foto
                </span>
              </>
            ) : (
              <>
                <CameraIcon size={32} strokeWidth={1.8} className="text-accent" />
                <span className="text-[15px] font-semibold text-ink">
                  Toca para subir la foto
                </span>
                <span className="text-[13px] text-muted">
                  Será la portada en el catálogo
                </span>
              </>
            )}
          </label>
          <input
            id="p-image"
            type="file"
            accept="image/png,image/jpeg"
            aria-describedby={errors.foto ? "p-image-error" : undefined}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const problem = validatePhoto(f);
              setPhoto(problem ? null : f);
              setPhotoUrl(problem ? "" : URL.createObjectURL(f));
              setErrors((prev) => ({ ...prev, foto: problem ?? undefined }));
              if (problem) e.target.value = "";
            }}
            className="absolute h-px w-px opacity-0"
          />
          {errors.foto && (
            <p id="p-image-error" role="alert" className={errorText}>
              {errors.foto}
            </p>
          )}
        </section>
        <section className={`${card} gap-4`}>
          <h2 className="text-base font-semibold">Información general</h2>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="p-name" className={label}>Nombre del producto</label>
            <input
              id="p-name"
              type="text"
              placeholder="Ej. Taza de cerámica mate"
              onInput={(e) => setName(e.currentTarget.value)}
              aria-describedby={errors.nombre ? "p-name-error" : undefined}
              className={inputClass}
            />
            {errors.nombre && <p id="p-name-error" role="alert" className={errorText}>{errors.nombre}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="p-desc" className={label}>Descripción</label>
            <textarea
              id="p-desc"
              rows={4}
              placeholder="Materiales, medidas y lo que lo hace especial."
              onInput={(e) => setDescription(e.currentTarget.value)}
              aria-describedby={errors.descripcion ? "p-desc-error" : undefined}
              className="h-[110px] resize-y rounded-xl border border-line-strong bg-field px-[14px] py-3 text-base leading-[1.45] text-ink"
            />
            {errors.descripcion && <p id="p-desc-error" role="alert" className={errorText}>{errors.descripcion}</p>}
          </div>
        </section>
        <section className={`${card} gap-4`}>
          <h2 className="text-base font-semibold">Precio e inventario</h2>
          <div className="flex gap-3">
            <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1.5">
              <label htmlFor="p-price" className={label}>Precio (MXN)</label>
              <div className="relative flex items-center">
                <span aria-hidden="true" className="absolute left-[14px] text-base text-muted">
                  $
                </span>
                <input
                  id="p-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  onInput={(e) => setPrice(e.currentTarget.value)}
                  aria-describedby={errors.precio ? "p-price-error" : undefined}
                  className={`w-full ${inputBase} pl-7 pr-3`}
                />
              </div>
              {errors.precio && <p id="p-price-error" role="alert" className={errorText}>{errors.precio}</p>}
            </div>
            <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1.5">
              <label htmlFor="p-stock" className={label}>Existencias</label>
              <input
                id="p-stock"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                placeholder="0"
                onInput={(e) => setStock(e.currentTarget.value)}
                aria-describedby={errors.cantidad ? "p-stock-error" : undefined}
                className={`w-full ${inputClass}`}
              />
              {errors.cantidad && <p id="p-stock-error" role="alert" className={errorText}>{errors.cantidad}</p>}
            </div>
          </div>
        </section>
        <section className={`${card} gap-3`}>
          <h2 className="text-base font-semibold">Vista previa</h2>
          <div className="flex items-center gap-3 rounded-xl border border-line bg-bg p-3">
            <div className="flex h-[72px] w-[72px] flex-none items-center justify-center overflow-hidden rounded-[10px] bg-thumb">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt="Portada del producto"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="text-faint" />
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-[15px] font-medium leading-[1.35]">{previewName}</p>
              <p className="text-[15px] font-semibold">{previewPrice}</p>
            </div>
          </div>
        </section>
      </main>
      <div className="sticky bottom-0 flex flex-col gap-2 border-t border-line bg-nav px-4 py-3">
        {serverError && <p role="alert" className={errorText}>{serverError}</p>}
        <button
          type="submit"
          disabled={busy}
          className={`h-[52px] w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${primaryButton}`}
        >
          {busy ? "Guardando…" : "Guardar producto"}
        </button>
      </div>
      </form>
    </Screen>
  );
}
