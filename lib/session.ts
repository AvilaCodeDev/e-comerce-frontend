const TOKEN_KEY = "token";
const USER_KEY = "idUsuario";
const EXPIRED_KEY = "sesionExpirada";

type Listener = () => void;

export function createSession(getStorage: () => Storage | undefined) {
  const listeners = new Set<Listener>();

  function read(key: string): string | null {
    try {
      return getStorage()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  function write(key: string, value: string | null) {
    try {
      const storage = getStorage();
      if (value === null) storage?.removeItem(key);
      else storage?.setItem(key, value);
    } catch {
      // Almacenamiento no disponible: la sesión solo vive en memoria de la página.
    }
  }

  return {
    getToken: () => read(TOKEN_KEY),
    getUserId(): number | null {
      const id = Number(read(USER_KEY));
      return Number.isInteger(id) && id > 0 ? id : null;
    },
    setCredentials(token: string, idUsuario: number) {
      write(TOKEN_KEY, token);
      write(USER_KEY, String(idUsuario));
    },
    clear({ expired = false }: { expired?: boolean } = {}) {
      write(TOKEN_KEY, null);
      write(USER_KEY, null);
      write(EXPIRED_KEY, expired ? "1" : null);
      listeners.forEach((listener) => listener());
    },
    takeExpiredNotice(): boolean {
      const expired = read(EXPIRED_KEY) !== null;
      if (expired) write(EXPIRED_KEY, null);
      return expired;
    },
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type Session = ReturnType<typeof createSession>;

export const session = createSession(() =>
  typeof window === "undefined" ? undefined : window.localStorage,
);
