const MAGIC: [prefix: string, mime: string][] = [
  ["iVBORw0KGgo", "image/png"],
  ["/9j/", "image/jpeg"],
];

/** Data URL de una foto en Base64, con el tipo inferido por su cabecera; null si no es PNG ni JPG. */
export function portadaSrc(base64: string): string | null {
  const match = MAGIC.find(([prefix]) => base64.startsWith(prefix));
  return match ? `data:${match[1]};base64,${base64}` : null;
}

/** Ejecuta las tareas en orden de llegada con a lo sumo `max` en vuelo. */
export function createLimiter(max: number) {
  let active = 0;
  const queue: (() => void)[] = [];

  const next = () => {
    if (active < max) queue.shift()?.();
  };

  return <T>(task: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      queue.push(() => {
        active++;
        task()
          .then(resolve, reject)
          .finally(() => {
            active--;
            next();
          });
      });
      next();
    });
}
