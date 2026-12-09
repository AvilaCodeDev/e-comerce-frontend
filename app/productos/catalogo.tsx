"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, type Articulo, type RenglonCarrito } from "@/lib/api-client";
import { formatMxn } from "@/lib/moneda";
import {
  BagIcon,
  Brand,
  LogoMark,
  PlusIcon,
  UserIcon,
} from "../_components/icons";
import { Screen } from "../_components/screen";
import { Portada } from "./portada";

const RETARDO_BUSQUEDA_MS = 300;

const navItem =
  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs";

export function Catalogo() {
  const [cart, setCart] = useState<RenglonCarrito[]>([]);
  const [adding, setAdding] = useState<number[]>([]);
  const [cartError, setCartError] = useState("");
  const cartCount = cart.reduce((sum, r) => sum + r.cantidad, 0);
  const [products, setProducts] = useState<Articulo[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const latest = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), RETARDO_BUSQUEDA_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const load = useCallback(async () => {
    const request = ++latest.current;
    setStatus("loading");
    try {
      const result = await api.buscaArticulos(search);
      if (request !== latest.current) return;
      setProducts(result);
      setStatus("ready");
    } catch (e) {
      if (request !== latest.current) return;
      setError(e instanceof Error ? e.message : "Error del servidor");
      setStatus("error");
    }
  }, [search]);

  useEffect(() => {
    // Carga inicial y recarga al cambiar el texto buscado (ya con retardo).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    api
      .verCarrito()
      .then(setCart)
      .catch(() => {
        // Sin Carrito legible el catálogo sigue usable; los ✓ aparecen tras el siguiente agregado.
      });
  }, []);

  const addToCart = async (product: Articulo) => {
    const id = product.idArticulo;
    setCartError("");
    setAdding((prev) => [...prev, id]);
    try {
      await api.agregaAlCarrito(id);
      try {
        setCart(await api.verCarrito());
      } catch {
        // El agregado ya se hizo: se refleja localmente en vez de mostrar un error falso.
        setCart((prev) =>
          prev.some((r) => r.idArticulo === id)
            ? prev.map((r) => (r.idArticulo === id ? { ...r, cantidad: r.cantidad + 1 } : r))
            : [...prev, { idArticulo: id, nombre: product.nombre, precio: product.precio, cantidad: 1 }],
        );
      }
    } catch (e) {
      setCartError(e instanceof Error ? e.message : "Error del servidor");
    } finally {
      setAdding((prev) => prev.filter((x) => x !== id));
    }
  };

  return (
    <Screen>
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <Link href="/productos" className="flex items-center gap-[10px] text-ink">
          <LogoMark />
          <Brand />
        </Link>
        <Link
          href="/carrito"
          aria-label={`Carrito, ${cartCount} artículos`}
          className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-ink"
        >
          <BagIcon />
          <span className="absolute right-0.5 top-[3px] flex h-[18px] min-w-[18px] items-center justify-center rounded-[9px] bg-accent px-[5px] text-[11px] font-bold text-bg">
            {cartCount}
          </span>
        </Link>
      </header>
      <div className="relative flex items-center px-4 pb-3">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
          className="absolute left-[30px] text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          placeholder="Buscar productos"
          aria-label="Buscar productos"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 w-full rounded-xl border border-line bg-surface pl-[42px] pr-[14px] text-base text-ink"
        />
      </div>
      <main className="flex flex-1 flex-col gap-[14px] px-4 pb-6 pt-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-display text-2xl font-semibold leading-[1.2] tracking-[-0.02em]">
              Productos
            </h1>
            {status === "ready" && (
              <p className="text-[13px] text-muted">{products.length} productos</p>
            )}
          </div>
          <button
            type="button"
            className="flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-[14px] text-sm font-medium text-ink"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M7 12h10M10 17h4" />
            </svg>
            Ordenar
          </button>
        </div>
        {cartError && (
          <p role="alert" className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink">
            {cartError}
          </p>
        )}
        {status === "loading" && (
          <p role="status" className="py-10 text-center text-sm text-muted">
            Cargando productos…
          </p>
        )}
        {status === "error" && (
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
        )}
        {status === "ready" && products.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">
            {search ? "No encontramos productos para tu búsqueda." : "Aún no hay productos."}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {status === "ready" && products.map((p) => {
            const isAdded = cart.some((r) => r.idArticulo === p.idArticulo);
            return (
              <article
                key={p.idArticulo}
                className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-surface"
              >
                <div className="relative">
                  <Portada idArticulo={p.idArticulo} nombre={p.nombre} />
                  <Link
                    href={`/productos/editar?id=${p.idArticulo}`}
                    aria-label={`Editar ${p.nombre}`}
                    className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-bg/[0.88] text-ink"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
                      <path d="m13.5 6.5 4 4" />
                    </svg>
                  </Link>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <h2 className="min-h-[38px] text-sm font-medium leading-[1.35]">
                    {p.nombre}
                  </h2>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <p className="text-[15px] font-semibold">{formatMxn(p.precio)}</p>
                    {isAdded ? (
                      <Link
                        href="/carrito"
                        aria-label={`${p.nombre} agregado, ver carrito`}
                        className="flex h-11 w-11 flex-none items-center justify-center rounded-xl border border-accent text-accent"
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m5 12 5 5 9-10" />
                        </svg>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void addToCart(p)}
                        disabled={adding.includes(p.idArticulo)}
                        aria-label={`Agregar ${p.nombre} al carrito`}
                        className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-xl bg-accent text-bg disabled:opacity-50"
                      >
                        <PlusIcon />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
      <nav
        aria-label="Principal"
        className="barra-inferior sticky bottom-0 grid grid-cols-3 border-t border-line bg-nav px-2 pb-2.5 pt-1.5"
      >
        <Link
          href="/productos"
          aria-current="page"
          className={`${navItem} font-semibold text-accent`}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="4" width="7" height="7" rx="1.5" />
            <rect x="13" y="4" width="7" height="7" rx="1.5" />
            <rect x="4" y="13" width="7" height="7" rx="1.5" />
            <rect x="13" y="13" width="7" height="7" rx="1.5" />
          </svg>
          Productos
        </Link>
        <Link href="/productos/nuevo" className={`${navItem} font-medium text-muted`}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <path d="M12 8v8M8 12h8" />
          </svg>
          Agregar
        </Link>
        <Link href="/cuenta" className={`${navItem} font-medium text-muted`}>
          <UserIcon />
          Cuenta
        </Link>
      </nav>
    </Screen>
  );
}
