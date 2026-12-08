"use client";

import Link from "next/link";
import { useState } from "react";
import { BagIcon, ChevronLeft, ImageIcon } from "../_components/icons";
import { Screen } from "../_components/screen";

type Item = { id: number; name: string; unit: number; qty: number };

const initialItems: Item[] = [
  { id: 2, name: "Audífonos inalámbricos", unit: 1499, qty: 1 },
  { id: 1, name: "Taza de cerámica mate", unit: 289, qty: 2 },
  { id: 8, name: "Botella térmica 750 ml", unit: 459, qty: 1 },
];

const fmt = (n: number) =>
  "$" +
  n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const stepButton =
  "flex h-[42px] w-11 cursor-pointer items-center justify-center border-0 bg-transparent text-ink";

export function Carrito() {
  const [items, setItems] = useState(initialItems);

  const setQty = (id: number, qty: number) =>
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, qty } : i)),
    );

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.unit, 0);
  const iva = subtotal - subtotal / 1.16;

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
          Carrito
        </h1>
        <p className="text-sm text-muted">
          {count === 1 ? "1 artículo" : `${count} artículos`}
        </p>
      </header>
      {items.length > 0 ? (
        <>
          <main className="flex flex-1 flex-col gap-3 p-4">
            <ul className="rounded-[14px] border border-line bg-surface">
              {items.map((it, idx) => (
                <li
                  key={it.id}
                  className={`flex items-start gap-3 p-4 ${idx === 0 ? "" : "border-t border-line"}`}
                >
                  <div
                    role="img"
                    aria-label={`Imagen de ${it.name}`}
                    className="flex h-[72px] w-[72px] flex-none items-center justify-center rounded-[10px] bg-thumb"
                  >
                    <ImageIcon className="text-faint" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-start gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <p className="text-[15px] font-medium leading-[1.35]">{it.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQty(it.id, 0)}
                        aria-label={`Eliminar ${it.name}`}
                        className="-mr-2.5 -mt-2.5 flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-muted"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M4 7h16" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12" />
                          <path d="M9 7V4h6v3" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-[13px] text-muted">{fmt(it.unit)} c/u</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div
                        role="group"
                        aria-label={`Cantidad de ${it.name}`}
                        className="flex items-center rounded-xl border border-line-strong bg-field"
                      >
                        <button
                          type="button"
                          onClick={() => setQty(it.id, it.qty - 1)}
                          aria-label="Quitar uno"
                          className={stepButton}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M5 12h14" />
                          </svg>
                        </button>
                        <span aria-live="polite" className="min-w-6 text-center text-[15px] font-semibold">
                          {it.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(it.id, it.qty + 1)}
                          aria-label="Agregar uno"
                          className={stepButton}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-base font-semibold">{fmt(it.unit * it.qty)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href="/productos"
              className="flex h-11 items-center gap-2 self-start text-sm font-semibold text-accent"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5" />
                <path d="m11 18-6-6 6-6" />
              </svg>
              Seguir comprando
            </Link>
            <section className="flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-4">
              <h2 className="text-base font-semibold">Resumen del pedido</h2>
              <dl className="flex flex-col gap-[10px] text-[15px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Subtotal ({count} artículos)</dt>
                  <dd className="font-medium">{fmt(subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Envío</dt>
                  <dd className="text-muted">Se calcula al pagar</dd>
                </div>
              </dl>
              <div className="h-px bg-line" />
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-base font-semibold">Total</span>
                <span className="font-display text-2xl font-semibold tracking-[-0.01em]">
                  {fmt(subtotal)}
                </span>
              </div>
              <p className="text-right text-[13px] text-muted">Incluye IVA de {fmt(iva)}</p>
            </section>
          </main>
          <div className="sticky bottom-0 flex items-center gap-4 border-t border-line bg-nav px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted">Total</span>
              <span className="text-lg font-semibold">{fmt(subtotal)}</span>
            </div>
            <button
              type="button"
              className="h-[52px] flex-1 cursor-pointer rounded-xl border-0 bg-accent text-base font-semibold text-bg"
            >
              Proceder al pago
            </button>
          </div>
        </>
      ) : (
        <main className="flex flex-1 flex-col p-4">
          <div className="flex flex-col items-center gap-3 rounded-[14px] border border-line bg-surface px-6 py-12 text-center">
            <BagIcon size={40} strokeWidth={1.5} className="text-muted" />
            <p className="text-lg font-semibold">Tu carrito está vacío</p>
            <p className="text-[15px] text-muted">
              Explora el catálogo y agrega lo que te guste.
            </p>
            <Link
              href="/productos"
              className="mt-2 flex h-12 items-center rounded-xl bg-accent px-5 text-[15px] font-semibold text-bg"
            >
              Ver productos
            </Link>
          </div>
        </main>
      )}
    </Screen>
  );
}
