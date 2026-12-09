import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, createApiClient } from "./api-client";
import { createSession } from "./session";

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  } as Storage;
}

function json(status: number, body: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

let fetchMock: ReturnType<typeof vi.fn>;
let session: ReturnType<typeof createSession>;
let api: ReturnType<typeof createApiClient>;

beforeEach(() => {
  fetchMock = vi.fn();
  const storage = memoryStorage();
  session = createSession(() => storage);
  api = createApiClient({ fetch: fetchMock as unknown as typeof fetch, session });
});

describe("login", () => {
  it("envía GET con email y password en la query, sin Bearer, y guarda token e id", async () => {
    fetchMock.mockReturnValue(json(200, { id_usuario: 7, token: "abc123" }));

    await api.login("ana@correo.com", "secreta123");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/usuarios/login?email=ana%40correo.com&password=secreta123");
    expect(init.method).toBe("GET");
    expect(init.headers.Authorization).toBeUndefined();
    expect(init.body).toBeUndefined();
    expect(session.getToken()).toBe("abc123");
    expect(session.getUserId()).toBe(7);
  });

  it("normaliza un 400 con el mensaje del servidor y no guarda token", async () => {
    fetchMock.mockReturnValue(json(400, { mensaje: "Acceso denegado" }));

    await expect(api.login("a@b.c", "x")).rejects.toMatchObject({ status: 400, message: "Acceso denegado" });
    expect(session.getToken()).toBeNull();
  });
});

describe("registraUsuario", () => {
  it("envía alta_usuario en snake_case y luego hace login con las mismas credenciales", async () => {
    fetchMock
      .mockReturnValueOnce(json(200, { mensaje: "OK" }))
      .mockReturnValueOnce(json(200, { id_usuario: 3, token: "nuevo" }));

    await api.registraUsuario({
      email: "ana@correo.com",
      password: "Secreta123",
      nombre: "Ana",
      apellidoPaterno: "Martínez",
      fechaNacimiento: "2000-05-01",
    });

    expect(fetchMock.mock.calls[0][0]).toBe("/api/usuarios/alta_usuario");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      apellido_paterno: "Martínez",
      fecha_nacimiento: "2000-05-01",
    });
    expect(fetchMock.mock.calls[1][0]).toBe("/api/usuarios/login?email=ana%40correo.com&password=Secreta123");
    expect(session.getToken()).toBe("nuevo");
  });

  it("no hace login si el alta falla (correo duplicado)", async () => {
    fetchMock.mockReturnValue(json(400, { mensaje: "El correo ya existe" }));

    await expect(
      api.registraUsuario({ email: "a@b.c", password: "x" }),
    ).rejects.toMatchObject({ message: "El correo ya existe" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("registraUsuario con login fallido", () => {
  it("avisa que la cuenta se creó si el login automático falla", async () => {
    fetchMock
      .mockReturnValueOnce(json(200, { mensaje: "OK" }))
      .mockReturnValueOnce(json(500, { mensaje: "Fallo" }));

    await expect(
      api.registraUsuario({ email: "a@b.c", password: "x" }),
    ).rejects.toMatchObject({ message: expect.stringContaining("cuenta se creó") });
  });
});

describe("logout", () => {
  it("envía Bearer y borra el token", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.logout();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/usuarios/logout");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(session.getToken()).toBeNull();
  });

  it("borra el token aunque el servidor falle", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(500, { mensaje: "Error interno" }));

    await api.logout();

    expect(session.getToken()).toBeNull();
  });

  it("no deja aviso de sesión expirada si el servidor responde 401", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(401, { mensaje: "Token ausente o inválido" }));

    await api.logout();

    expect(session.getToken()).toBeNull();
    expect(session.takeExpiredNotice()).toBe(false);
  });

  it("borra el token aunque la red falle", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockRejectedValue(new TypeError("network"));

    await api.logout();

    expect(session.getToken()).toBeNull();
  });
});

describe("llamadas protegidas", () => {
  it("convierte camelCase a snake_case al enviar y snake_case a camelCase al recibir", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { id_usuario: 7, nombre_completo: "Ana" }));

    const result = await api.call("usuarios", "consulta_usuario", { fechaNacimiento: "2000-01-01" });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ fecha_nacimiento: "2000-01-01" });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
    expect(result).toEqual({ idUsuario: 7, nombreCompleto: "Ana" });
  });

  it("convierte claves dentro de arreglos anidados", async () => {
    fetchMock.mockReturnValue(json(200, [{ id_articulo: 1, fotos_b64: ["x"] }]));

    expect(await api.call("articulos", "lista_articulos")).toEqual([
      { idArticulo: 1, fotosB64: ["x"] },
    ]);
  });

  it("un 401 limpia la sesión, marca expirada y notifica", async () => {
    session.setCredentials("tok", 1);
    const listener = vi.fn();
    session.subscribe(listener);
    fetchMock.mockReturnValue(json(401, { mensaje: "Token ausente o inválido" }));

    await expect(api.call("articulos", "lista_articulos")).rejects.toMatchObject({ status: 401 });

    expect(session.getToken()).toBeNull();
    expect(session.takeExpiredNotice()).toBe(true);
    expect(session.takeExpiredNotice()).toBe(false);
    expect(listener).toHaveBeenCalled();
  });

  it("normaliza un 500 con mensaje del servidor", async () => {
    fetchMock.mockReturnValue(json(500, { mensaje: "Fallo interno" }));

    const error = await api.call("articulos", "lista_articulos").catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 500, message: "Fallo interno" });
  });

  it("usa un mensaje genérico si el cuerpo de error no es JSON", async () => {
    fetchMock.mockReturnValue(Promise.resolve(new Response("<html>", { status: 502 })));

    await expect(api.call("articulos", "lista_articulos")).rejects.toMatchObject({
      status: 502,
      message: "Error del servidor",
    });
  });

  it("normaliza un fallo de red", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(api.call("articulos", "lista_articulos")).rejects.toMatchObject({
      status: 0,
      message: "No se pudo conectar con el servidor",
    });
  });
});

describe("listaArticulos", () => {
  it("llama lista_articulos con Bearer y devuelve los Artículos en camelCase", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(
      json(200, [{ id_articulo: 1, nombre: "Taza", descripcion: "Mate", precio: 289 }]),
    );

    const articulos = await api.listaArticulos();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/lista_articulos");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(articulos).toEqual([{ idArticulo: 1, nombre: "Taza", descripcion: "Mate", precio: 289 }]);
  });

  it("propaga el mensaje del servidor cuando falla", async () => {
    fetchMock.mockReturnValue(json(500, { mensaje: "Fallo interno" }));

    await expect(api.listaArticulos()).rejects.toMatchObject({ status: 500, message: "Fallo interno" });
  });
});

describe("consultaArticulo", () => {
  it("llama consulta_articulo con id_articulo y devuelve las fotos en camelCase", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(
      json(200, {
        id_articulo: 7,
        nombre: "Taza",
        descripcion: "Mate",
        precio: 289,
        fotos: [{ id_foto: 3, foto: "iVBORw0KGgo" }],
      }),
    );

    const detalle = await api.consultaArticulo(7);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/consulta_articulo");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body)).toEqual({ id_articulo: 7 });
    expect(detalle.fotos).toEqual([{ idFoto: 3, foto: "iVBORw0KGgo" }]);
  });
});

describe("buscaArticulos", () => {
  it("llama busca_articulos con el texto y devuelve los Artículos", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(
      json(200, [{ id_articulo: 1, nombre: "Taza", descripcion: "Mate", precio: 289 }]),
    );

    const articulos = await api.buscaArticulos("taza");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/busca_articulos");
    expect(JSON.parse(init.body)).toEqual({ texto: "taza" });
    expect(articulos).toHaveLength(1);
  });

  it.each(["", "   "])("con texto vacío (%j) usa lista_articulos y no busca_articulos", async (texto) => {
    fetchMock.mockReturnValue(json(200, []));

    await api.buscaArticulos(texto);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain("articulos/lista_articulos");
  });
});

describe("altaArticulo", () => {
  it("envía alta_articulo con fotografía y las credenciales en el cuerpo", async () => {
    session.setCredentials("tok", 4);
    fetchMock.mockReturnValue(json(200, {}));

    await api.altaArticulo({ nombre: "Taza", descripcion: "Mate", precio: 10, cantidad: 2, fotos: ["AAAA"] });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/alta_articulo");
    expect(JSON.parse(init.body)).toEqual({
      nombre: "Taza",
      descripcion: "Mate",
      precio: 10,
      cantidad: 2,
      fotografia: "AAAA",
      fotos: [],
      id_usuario: 4,
      token: "tok",
    });
  });

  it("propaga el mensaje del servidor", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(400, { mensaje: "Precio inválido" }));

    await expect(api.altaArticulo({ nombre: "x", descripcion: "y", precio: 1, cantidad: 1, fotos: ["A"] })).rejects.toMatchObject({ status: 400, message: "Precio inválido" });
  });
});

describe("verCarrito", () => {
  it("envía ver_carrito con Bearer y devuelve los renglones en camelCase", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(
      json(200, { articulos: [{ id_articulo: 3, nombre: "Taza", precio: 10, cantidad: 2 }] }),
    );

    const carrito = await api.verCarrito();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("compras/ver_carrito");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(carrito).toEqual([{ idArticulo: 3, nombre: "Taza", precio: 10, cantidad: 2 }]);
  });
});

describe("agregaAlCarrito", () => {
  it("envía agrega_al_carrito con la cantidad indicada", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.agregaAlCarrito(7);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("compras/agrega_al_carrito");
    expect(JSON.parse(init.body)).toEqual({ id_articulo: 7, cantidad: 1 });
  });

  it("propaga el mensaje del servidor cuando excede las Existencias", async () => {
    fetchMock.mockReturnValue(
      json(400, { mensaje: "La cantidad solicitada excede las Existencias disponibles (1)" }),
    );

    await expect(api.agregaAlCarrito(7)).rejects.toMatchObject({
      status: 400,
      message: "La cantidad solicitada excede las Existencias disponibles (1)",
    });
  });
});

describe("quitaDelCarrito", () => {
  it("envía quita_del_carrito con el id del Artículo", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.quitaDelCarrito(7);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("compras/quita_del_carrito");
    expect(JSON.parse(init.body)).toEqual({ id_articulo: 7 });
  });
});

describe("finalizaCompra", () => {
  it("envía finaliza_compra con Bearer y sin cuerpo adicional", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.finalizaCompra();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("compras/finaliza_compra");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body)).toEqual({});
  });

  it("propaga el mensaje del servidor cuando faltan Existencias", async () => {
    fetchMock.mockReturnValue(json(400, { mensaje: "Existencias insuficientes del artículo 7" }));

    await expect(api.finalizaCompra()).rejects.toMatchObject({
      status: 400,
      message: "Existencias insuficientes del artículo 7",
    });
  });
});

describe("consultaUsuario", () => {
  it("envía consulta_usuario con Bearer y devuelve el perfil en camelCase", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(
      json(200, {
        email: "ana@correo.com",
        nombre: "Ana",
        apellido_paterno: "Martínez",
        apellido_materno: null,
        fecha_nacimiento: "2000-05-01",
        telefono: 5512345678,
        genero: "F",
        foto: null,
      }),
    );

    const perfil = await api.consultaUsuario();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("usuarios/consulta_usuario");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(perfil).toMatchObject({ apellidoPaterno: "Martínez", fechaNacimiento: "2000-05-01", genero: "F" });
  });
});

describe("modificaUsuario", () => {
  it("envía modifica_usuario con los datos en snake_case", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.modificaUsuario({
      nombre: "Ana",
      apellidoPaterno: "Martínez",
      fechaNacimiento: "2000-05-01",
      genero: "F",
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("usuarios/modifica_usuario");
    expect(JSON.parse(init.body)).toEqual({
      nombre: "Ana",
      apellido_paterno: "Martínez",
      fecha_nacimiento: "2000-05-01",
      genero: "F",
    });
  });

  it("propaga el mensaje del servidor", async () => {
    fetchMock.mockReturnValue(json(400, { mensaje: "genero debe ser un solo caracter" }));

    await expect(
      api.modificaUsuario({ nombre: "A", apellidoPaterno: "B", fechaNacimiento: "2000-01-01", genero: "Fem" }),
    ).rejects.toMatchObject({ status: 400, message: "genero debe ser un solo caracter" });
  });
});

describe("modificaFoto", () => {
  it("envía modifica_foto con la foto en Base64", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.modificaFoto("AAAA");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("usuarios/modifica_foto");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body)).toEqual({ foto: "AAAA" });
  });
});

describe("modificaArticulo", () => {
  it("envía modifica_articulo con el id y los datos en snake_case", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.modificaArticulo({ idArticulo: 7, nombre: "Taza", descripcion: "Mate", precio: 10.5 });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/modifica_articulo");
    expect(JSON.parse(init.body)).toEqual({ id_articulo: 7, nombre: "Taza", descripcion: "Mate", precio: 10.5 });
  });
});

describe("agregaFoto y quitaFoto", () => {
  it("agrega_foto envía el id del Artículo y la foto en Base64", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.agregaFoto(7, "AAAA");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/agrega_foto");
    expect(JSON.parse(init.body)).toEqual({ id_articulo: 7, foto: "AAAA" });
  });

  it("quita_foto envía el id del Artículo y el de la foto", async () => {
    session.setCredentials("tok", 1);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.quitaFoto(7, 3);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("articulos/quita_foto");
    expect(JSON.parse(init.body)).toEqual({ id_articulo: 7, id_foto: 3 });
  });
});

describe("borrados por DELETE", () => {
  beforeEach(() => session.setCredentials("tok", 4));

  it("borraArticulo envía DELETE con id_articulo y credenciales en la query", async () => {
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.borraArticulo(9);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/articulos/borra_articulo?id_articulo=9&id_usuario=4&token=tok");
    expect(init.method).toBe("DELETE");
    expect(init.body).toBeUndefined();
  });

  it("borraArticulo propaga el rechazo si el Artículo está en un Carrito", async () => {
    fetchMock.mockReturnValue(json(400, { mensaje: "El artículo está en un Carrito" }));

    await expect(api.borraArticulo(9)).rejects.toMatchObject({ status: 400 });
  });

  it("vaciaCarrito envía DELETE a elimina_carrito_compra", async () => {
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.vaciaCarrito();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/compras/elimina_carrito_compra?id_usuario=4&token=tok");
    expect(init.method).toBe("DELETE");
  });

  it("sin sesión no llama al servidor", async () => {
    session.clear();

    await expect(api.vaciaCarrito()).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("eliminaUsuario", () => {
  it("envía elimina_usuario con Bearer y cierra la sesión local", async () => {
    session.setCredentials("tok", 4);
    fetchMock.mockReturnValue(json(200, { mensaje: "OK" }));

    await api.eliminaUsuario();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain("usuarios/elimina_usuario");
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(session.getToken()).toBeNull();
    expect(session.getUserId()).toBeNull();
  });

  it("conserva la sesión si el servidor rechaza la baja", async () => {
    session.setCredentials("tok", 4);
    fetchMock.mockReturnValue(json(500, { mensaje: "Error" }));

    await expect(api.eliminaUsuario()).rejects.toMatchObject({ status: 500 });
    expect(session.getToken()).toBe("tok");
  });
});
