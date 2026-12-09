import { apiUrl } from "./api";
import { session as defaultSession, type Session } from "./session";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Service = "usuarios" | "articulos" | "compras";

const toSnake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (key: string) => key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());

function convertKeys(value: unknown, convert: (key: string) => string): unknown {
  if (Array.isArray(value)) return value.map((item) => convertKeys(item, convert));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [convert(k), convertKeys(v, convert)]),
    );
  }
  return value;
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.mensaje === "string") return body.mensaje;
  } catch {
    // Cuerpo no JSON (p. ej. página de error del proxy).
  }
  return "Error del servidor";
}

export type Articulo = { idArticulo: number; nombre: string; descripcion: string; precio: number };

export type AltaArticulo = {
  nombre: string;
  descripcion: string;
  precio: number;
  cantidad: number;
  fotos: string[];
};

export type ArticuloDetalle = Omit<Articulo, "id"> & {
  idArticulo: number;
  fotos: { idFoto: number; foto: string }[];
};

export type RenglonCarrito = { idArticulo: number; nombre: string; precio: number; cantidad: number };

export type Perfil = {
  email: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string | null;
  fechaNacimiento: string;
  telefono: number | null;
  genero: string | null;
  foto: string | null;
};

/** Datos editables del perfil: `modifica_usuario` los reemplaza, lo omitido queda vacío. */
export type ModificaUsuario = {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  fechaNacimiento: string;
  telefono?: number;
  genero?: string;
};

export function createApiClient({
  fetch: fetchFn = (...args) => globalThis.fetch(...args),
  session = defaultSession,
}: { fetch?: typeof fetch; session?: Session } = {}) {
  async function call<T = unknown>(
    service: Service,
    operation: string,
    body: Record<string, unknown> = {},
  ): Promise<T> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const token = session.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    let response: Response;
    try {
      response = await fetchFn(apiUrl(`${service}/${operation}`), {
        method: "POST",
        headers,
        body: JSON.stringify(convertKeys(body, toSnake)),
      });
    } catch {
      throw new ApiError(0, "No se pudo conectar con el servidor");
    }

    if (!response.ok) {
      if (response.status === 401 && token) session.clear({ expired: true });
      throw new ApiError(response.status, await errorMessage(response));
    }
    return convertKeys(await response.json(), toCamel) as T;
  }

  async function login(email: string, password: string): Promise<void> {
    const { token } = await call<{ token: string }>("usuarios", "login", { email, password });
    session.setToken(token);
  }

  return {
    call,
    login,

    async registraUsuario(usuario: Record<string, unknown> & { email: string; password: string }) {
      await call("usuarios", "alta_usuario", usuario);
      try {
        await login(usuario.email, usuario.password);
      } catch {
        throw new ApiError(0, "Tu cuenta se creó, pero no se pudo iniciar sesión. Inicia sesión desde la pantalla de acceso.");
      }
    },

    listaArticulos: () => call<Articulo[]>("articulos", "lista_articulos"),

    /** Texto vacío vuelve al listado completo: el backend rechaza `busca_articulos` sin texto. */
    buscaArticulos: (texto: string) => {
      const buscado = texto.trim();
      return buscado
        ? call<Articulo[]>("articulos", "busca_articulos", { texto: buscado })
        : call<Articulo[]>("articulos", "lista_articulos");
    },

    altaArticulo: (articulo: AltaArticulo) => call("articulos", "alta_articulo", articulo),

    /** Reemplaza nombre, descripción y precio; las Existencias no se pueden modificar desde la API. */
    modificaArticulo: (datos: { idArticulo: number; nombre: string; descripcion: string; precio: number }) =>
      call("articulos", "modifica_articulo", datos),

    agregaFoto: (idArticulo: number, foto: string) => call("articulos", "agrega_foto", { idArticulo, foto }),

    quitaFoto: (idArticulo: number, idFoto: number) => call("articulos", "quita_foto", { idArticulo, idFoto }),

    consultaArticulo: (idArticulo: number) =>
      call<ArticuloDetalle>("articulos", "consulta_articulo", { idArticulo }),

    verCarrito: async () =>
      (await call<{ articulos: RenglonCarrito[] }>("compras", "ver_carrito")).articulos,

    agregaAlCarrito: (idArticulo: number, cantidad = 1) =>
      call("compras", "agrega_al_carrito", { idArticulo, cantidad }),

    quitaDelCarrito: (idArticulo: number) => call("compras", "quita_del_carrito", { idArticulo }),

    /** Todo o nada: si falta Existencia de algún Artículo el servidor rechaza y el Carrito queda igual. */
    finalizaCompra: () => call("compras", "finaliza_compra"),

    consultaUsuario: () => call<Perfil>("usuarios", "consulta_usuario"),

    modificaUsuario: (datos: ModificaUsuario) => call("usuarios", "modifica_usuario", datos),

    /** Reemplaza la foto: cada Usuario tiene a lo más una. */
    modificaFoto: (foto: string) => call("usuarios", "modifica_foto", { foto }),

    async logout(): Promise<void> {
      try {
        await call("usuarios", "logout");
      } catch {
        // El cierre local ocurre aunque el servidor falle.
      }
      session.clear();
    },
  };
}

export const api = createApiClient();
