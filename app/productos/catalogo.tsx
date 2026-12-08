"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BagIcon,
  Brand,
  ImageIcon,
  LogoMark,
  PlusIcon,
  UserIcon,
} from "../_components/icons";
import { Screen } from "../_components/screen";

const products = [
  { id: 1, name: "Taza de cerámica mate", price: "$289.00" },
  { id: 2, name: "Audífonos inalámbricos", price: "$1,499.00" },
  { id: 3, name: "Playera de algodón orgánico", price: "$399.00" },
  { id: 4, name: "Mochila urbana 20 L", price: "$1,150.00" },
  { id: 5, name: "Lámpara de escritorio LED", price: "$749.00" },
  { id: 6, name: "Teclado mecánico compacto", price: "$1,899.00" },
  { id: 7, name: "Sudadera básica", price: "$699.00" },
  { id: 8, name: "Botella térmica 750 ml", price: "$459.00" },
];

const BASE_CART = 4;

const navItem =
  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs";

export function Catalogo() {
  const [added, setAdded] = useState<number[]>([]);
  const cartCount = BASE_CART + added.length;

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
          className="h-11 w-full rounded-xl border border-line bg-surface pl-[42px] pr-[14px] text-base text-ink"
        />
      </div>
      <main className="flex flex-1 flex-col gap-[14px] px-4 pb-6 pt-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-display text-2xl font-semibold leading-[1.2] tracking-[-0.02em]">
              Productos
            </h1>
            <p className="text-[13px] text-muted">{products.length} productos</p>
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
        <div className="grid grid-cols-2 gap-3">
          {products.map((p) => {
            const isAdded = added.includes(p.id);
            return (
              <article
                key={p.id}
                className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-surface"
              >
                <div
                  role="img"
                  aria-label={`Imagen de ${p.name}`}
                  className="flex aspect-square items-center justify-center bg-thumb"
                >
                  <ImageIcon size={32} className="text-faint" />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <h2 className="min-h-[38px] text-sm font-medium leading-[1.35]">
                    {p.name}
                  </h2>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <p className="text-[15px] font-semibold">{p.price}</p>
                    {isAdded ? (
                      <Link
                        href="/carrito"
                        aria-label={`${p.name} agregado, ver carrito`}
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
                        onClick={() => setAdded((prev) => [...prev, p.id])}
                        aria-label={`Agregar ${p.name} al carrito`}
                        className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-xl bg-accent text-bg"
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
        className="sticky bottom-0 grid grid-cols-3 border-t border-line bg-nav px-2 pb-2.5 pt-1.5"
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
        <Link href="/" className={`${navItem} font-medium text-muted`}>
          <UserIcon />
          Cuenta
        </Link>
      </nav>
    </Screen>
  );
}
