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
  type Request = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    /** En GET y DELETE viaja en la query string; en los demás, como cuerpo JSON. */
    params?: Record<string, unknown>;
  };

  async function send<T>(service: Service, operation: string, { method = "POST", params = {} }: Request): Promise<T> {
    const headers: Record<string, string> = {};
    const token = session.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const converted = convertKeys(params, toSnake) as Record<string, unknown>;
    const hasBody = method === "POST" || method === "PUT";
    let url = apiUrl(`${service}/${operation}`);
    if (hasBody) headers["Content-Type"] = "application/json";
    else {
      const query = new URLSearchParams(
        Object.entries(converted).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]),
      ).toString();
      if (query) url += `?${query}`;
    }

    let response: Response;
    try {
      response = await fetchFn(url, { method, headers, ...(hasBody && { body: JSON.stringify(converted) }) });
    } catch {
      throw new ApiError(0, "No se pudo conectar con el servidor");
    }

    if (!response.ok) {
      if (response.status === 401 && token) session.clear({ expired: true });
      throw new ApiError(response.status, await errorMessage(response));
    }
    return convertKeys(await response.json(), toCamel) as T;
  }

  function call<T = unknown>(service: Service, operation: string, body: Record<string, unknown> = {}): Promise<T> {
    return send<T>(service, operation, { params: body });
  }

  /** Credenciales que las operaciones RF piden en el cuerpo o la query en lugar del encabezado. */
  function credenciales() {
    const token = session.getToken();
    const idUsuario = session.getUserId();
    if (!token || idUsuario === null) throw new ApiError(401, "Inicia sesión para continuar");
    return { idUsuario, token };
  }

  async function login(email: string, password: string): Promise<void> {
    const { idUsuario, token } = await send<{ idUsuario: number; token: string }>("usuarios", "login", {
      method: "GET",
      params: { email, password },
    });
    session.setCredentials(token, idUsuario);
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

    altaArticulo: async ({ fotos: [fotografia, ...fotos], ...articulo }: AltaArticulo) =>
      call("articulos", "alta_articulo", { ...articulo, fotografia, fotos, ...credenciales() }),

    /** Da de baja el Artículo con sus fotos y Existencias; el servidor lo rechaza si está en algún Carrito. */
    borraArticulo: async (idArticulo: number) =>
      send("articulos", "borra_articulo", { method: "DELETE", params: { idArticulo, ...credenciales() } }),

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

    /** Vacía el Carrito y devuelve sus cantidades a las Existencias. */
    vaciaCarrito: async () => send("compras", "elimina_carrito_compra", { method: "DELETE", params: credenciales() }),

    /** Todo o nada: si falta Existencia de algún Artículo el servidor rechaza y el Carrito queda igual. */
    finalizaCompra: () => call("compras", "finaliza_compra"),

    consultaUsuario: () => call<Perfil>("usuarios", "consulta_usuario"),

    modificaUsuario: (datos: ModificaUsuario) => call("usuarios", "modifica_usuario", datos),

    /** Da de baja la cuenta (vacía su Carrito antes) y cierra la sesión local. */
    async eliminaUsuario(): Promise<void> {
      await call("usuarios", "elimina_usuario");
      session.clear();
    },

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
