"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api-client";
import { createLimiter, portadaSrc } from "@/lib/portadas";
import { ImageIcon } from "../_components/icons";

const MAX_PETICIONES = 4;
const limit = createLimiter(MAX_PETICIONES);

/** Portada de una tarjeta: pide la primera foto al entrar en pantalla y, si falta o falla, deja el marcador. */
export function Portada({ idArticulo, nombre }: { idArticulo: number; nombre: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        limit(() => (cancelled ? Promise.resolve(null) : api.consultaArticulo(idArticulo)))
          .then((detalle) => {
            const foto = detalle?.fotos[0]?.foto;
            if (!cancelled && foto) setSrc(portadaSrc(foto));
          })
          .catch(() => {
            // Sin foto o con error se conserva el marcador.
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [idArticulo]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Imagen de ${nombre}`}
      className="flex aspect-square items-center justify-center overflow-hidden bg-thumb"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL: next/image no aplica en export estático.
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <ImageIcon size={32} className="text-faint" />
      )}
    </div>
  );
}
