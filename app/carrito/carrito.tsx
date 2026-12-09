"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, type RenglonCarrito } from "@/lib/api-client";
import { calculaTotales, quitaUno, totalRenglon } from "@/lib/carrito";
import { formatMxn as fmt } from "@/lib/moneda";
import { BagIcon, ChevronLeft, ImageIcon } from "../_components/icons";
import { Screen } from "../_components/screen";

const stepButton =
  "flex h-[42px] w-11 cursor-pointer items-center justify-center border-0 bg-transparent text-ink disabled:opacity-50";

const mensaje = (e: unknown) => (e instanceof Error ? e.message : "Error del servidor");

export function Carrito() {
  const [items, setItems] = useState<RenglonCarrito[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number[]>([]);
  const [actionError, setActionError] = useState("");
  const [paying, setPaying] = useState(false);
  const [purchased, setPurchased] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      setItems(await api.verCarrito());
      setStatus("ready");
    } catch (e) {
      setError(mensaje(e));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    // Carga inicial del Carrito del Usuario.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  /** Aplica el cambio y siempre vuelve a leer el Carrito, también si el cambio falló a medias. */
  const change = async (id: number, action: () => Promise<unknown>) => {
    setActionError("");
    setBusy((prev) => [...prev, id]);
    try {
      await action();
    } catch (e) {
      setActionError(mensaje(e));
    }
    try {
      setItems(await api.verCarrito());
    } catch (e) {
      setError(mensaje(e));
      setStatus("error");
    } finally {
      setBusy((prev) => prev.filter((x) => x !== id));
    }
  };

  const clearCart = async () => {
    if (!window.confirm("¿Vaciar el carrito? Se quitarán todos los artículos.")) return;
    setActionError("");
    setPaying(true);
    try {
      await api.vaciaCarrito();
      setItems([]);
    } catch (e) {
      setActionError(mensaje(e));
    }
    setPaying(false);
  };

  const checkout = async () => {
    setActionError("");
    setPaying(true);
    try {
      await api.finalizaCompra();
    } catch (e) {
      setActionError(mensaje(e));
      setPaying(false);
      return;
    }
    // La Compra ya se hizo: el Carrito vacío se muestra aunque no se pueda releer.
    setItems([]);
    setPurchased(true);
    setPaying(false);
  };

  const { articulos: count, subtotal, total, iva } = calculaTotales(items);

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
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => void clearCart()}
            disabled={paying}
            className="h-11 cursor-pointer border-0 bg-transparent px-2 text-sm font-medium text-red-400 disabled:opacity-50"
          >
            Vaciar
          </button>
        )}
      </header>
      {status === "loading" && (
        <main className="flex flex-1 flex-col p-4">
          <p role="status" className="py-10 text-center text-sm text-muted">
            Cargando carrito…
          </p>
        </main>
      )}
      {status === "error" && (
        <main className="flex flex-1 flex-col p-4">
          <div role="alert" className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-muted">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="h-11 cursor-pointer rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-ink"
            >
              Reintentar
            </button>
          </div>
        </main>
      )}
      {status === "ready" && items.length > 0 && (
        <>
          <main className="flex flex-1 flex-col gap-3 p-4">
            {actionError && (
              <p role="alert" className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink">
                {actionError}
              </p>
            )}
            <ul className="rounded-[14px] border border-line bg-surface">
              {items.map((it, idx) => (
                <li
                  key={it.idArticulo}
                  className={`flex items-start gap-3 p-4 ${idx === 0 ? "" : "border-t border-line"}`}
                >
                  <div
                    role="img"
                    aria-label={`Imagen de ${it.nombre}`}
                    className="flex h-[72px] w-[72px] flex-none items-center justify-center rounded-[10px] bg-thumb"
                  >
                    <ImageIcon className="text-faint" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-start gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <p className="text-[15px] font-medium leading-[1.35]">{it.nombre}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void change(it.idArticulo, () => api.quitaDelCarrito(it.idArticulo))}
                        disabled={busy.includes(it.idArticulo)}
                        aria-label={`Eliminar ${it.nombre}`}
                        className="-mr-2.5 -mt-2.5 flex h-11 w-11 flex-none cursor-pointer disabled:opacity-50 items-center justify-center rounded-xl border-0 bg-transparent text-muted"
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
                    <p className="text-[13px] text-muted">{fmt(it.precio)} c/u</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div
                        role="group"
                        aria-label={`Cantidad de ${it.nombre}`}
                        className="flex items-center rounded-xl border border-line-strong bg-field"
                      >
                        <button
                          type="button"
                          onClick={() => void change(it.idArticulo, () => quitaUno(api, it))}
                          disabled={busy.includes(it.idArticulo)}
                          aria-label="Quitar uno"
                          className={stepButton}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M5 12h14" />
                          </svg>
                        </button>
                        <span aria-live="polite" className="min-w-6 text-center text-[15px] font-semibold">
                          {it.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => void change(it.idArticulo, () => api.agregaAlCarrito(it.idArticulo, 1))}
                          disabled={busy.includes(it.idArticulo)}
                          aria-label="Agregar uno"
                          className={stepButton}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-base font-semibold">{fmt(totalRenglon(it))}</p>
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
                  {fmt(total)}
                </span>
              </div>
              <p className="text-right text-[13px] text-muted">Incluye IVA de {fmt(iva)}</p>
            </section>
          </main>
          <div className="barra-inferior sticky bottom-0 flex items-center gap-4 border-t border-line bg-nav px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted">Total</span>
              <span className="text-lg font-semibold">{fmt(total)}</span>
            </div>
            <button
              type="button"
              onClick={() => void checkout()}
              disabled={paying}
              className="h-[52px] flex-1 cursor-pointer rounded-xl border-0 bg-accent text-base font-semibold text-bg disabled:opacity-50"
            >
              {paying ? "Procesando…" : "Proceder al pago"}
            </button>
          </div>
        </>
      )}
      {status === "ready" && items.length === 0 && (
        <main className="flex flex-1 flex-col p-4">
          <div className="flex flex-col items-center gap-3 rounded-[14px] border border-line bg-surface px-6 py-12 text-center">
            {purchased && (
              <p role="status" className="text-[15px] font-semibold text-accent">
                ¡Compra realizada con éxito!
              </p>
            )}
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
