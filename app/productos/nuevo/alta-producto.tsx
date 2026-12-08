"use client";

import Link from "next/link";
import { useState } from "react";
import { CameraIcon, ChevronLeft, ImageIcon } from "../../_components/icons";
import { Screen, card, inputBase, inputClass, primaryButton } from "../../_components/screen";

const label = "text-sm font-medium";

export function AltaProducto() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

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
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPhotoUrl(URL.createObjectURL(f));
            }}
            className="absolute h-px w-px opacity-0"
          />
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
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="p-desc" className={label}>Descripción</label>
            <textarea
              id="p-desc"
              rows={4}
              placeholder="Materiales, medidas y lo que lo hace especial."
              className="h-[110px] resize-y rounded-xl border border-line-strong bg-field px-[14px] py-3 text-base leading-[1.45] text-ink"
            />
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
                  className={`w-full ${inputBase} pl-7 pr-3`}
                />
              </div>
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
                className={`w-full ${inputClass}`}
              />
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
      <div className="sticky bottom-0 border-t border-line bg-nav px-4 py-3">
        <Link href="/productos" className={`h-[52px] ${primaryButton}`}>
          Guardar producto
        </Link>
      </div>
    </Screen>
  );
}
