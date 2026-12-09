# Artículos de compra

Frontend Next.js exportado como sitio estático para servirlo con Nginx.

## Comandos (pnpm)

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo. Redirige `/api/*` al gateway de `API_GATEWAY_URL`. |
| `pnpm build` | Genera el sitio estático en `out/` (una carpeta con `index.html` por ruta, URLs con barra final). |
| `pnpm test` | Ejecuta las pruebas (Vitest). |

## Configuración

- `NEXT_PUBLIC_API_URL`: URL base de la API, fijada al construir. Por defecto `/api`.
- `API_GATEWAY_URL`: solo en `pnpm dev`, p. ej. `API_GATEWAY_URL=http://localhost:8080 pnpm dev`. No afecta al build.

## Notas

`cacheComponents` y `partialPrefetching` están desactivados: Next.js no los soporta con `output: "export"`.

## Verificación manual de extremo a extremo

Con el gateway levantado (`API_GATEWAY_URL=... pnpm dev`):

1. **Registro**: en `/registro` crea una cuenta; al terminar queda con sesión iniciada.
2. **Login**: cierra sesión y vuelve a entrar en `/` con el mismo correo y contraseña.
3. **Alta**: en `/productos/nuevo` da de alta un Artículo con precio, Existencias y foto.
4. **Catálogo**: en `/productos` aparece el Artículo; agrégalo al Carrito y el contador sube.
5. **Carrito**: en `/carrito` ajusta cantidades; los totales coinciden con los renglones.
6. **Compra (éxito)**: pulsa «Proceder al pago». El botón se deshabilita mientras se envía, se muestra «¡Compra realizada con éxito!» con el Carrito vacío, y el contador del catálogo queda en 0. Las Existencias del Artículo disminuyen.
7. **Compra (error)**: agrega más unidades que las Existencias (p. ej. desde otro usuario agota el Artículo) y paga. Se muestra el mensaje del servidor («Existencias insuficientes del artículo N») y el Carrito queda sin cambios.
8. **Logout**: cierra sesión; `/productos` y `/carrito` vuelven a pedir login.
