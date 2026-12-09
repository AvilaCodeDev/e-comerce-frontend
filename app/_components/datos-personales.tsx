import type { DatosPersonales } from "@/lib/registro";
import { inputBase, inputClass } from "./screen";

const field = "flex min-w-0 flex-1 basis-0 flex-col gap-1.5";
const label = "text-sm font-medium";

/** Campos de datos personales comunes al registro y a la edición de la cuenta. */
export function CamposDatosPersonales({
  prefix,
  defaults,
}: {
  prefix: string;
  defaults?: DatosPersonales;
}) {
  return (
    <>
      <div className={field}>
        <label htmlFor={`${prefix}-name`} className={label}>Nombre</label>
        <input
          id={`${prefix}-name`}
          name="nombre"
          type="text"
          required
          placeholder="Ana"
          autoComplete="given-name"
          defaultValue={defaults?.nombre}
          className={`w-full ${inputClass}`}
        />
      </div>
      <div className="flex gap-3">
        <div className={field}>
          <label htmlFor={`${prefix}-last`} className={label}>Apellido paterno</label>
          <input
            id={`${prefix}-last`}
            name="apellidoPaterno"
            type="text"
            required
            placeholder="Martínez"
            autoComplete="family-name"
            defaultValue={defaults?.apellidoPaterno}
            className={`w-full ${inputClass}`}
          />
        </div>
        <div className={field}>
          <label htmlFor={`${prefix}-last2`} className={label}>
            Apellido materno <span className="font-normal text-muted">(opcional)</span>
          </label>
          <input
            id={`${prefix}-last2`}
            name="apellidoMaterno"
            type="text"
            placeholder="López"
            defaultValue={defaults?.apellidoMaterno}
            className={`w-full ${inputClass}`}
          />
        </div>
      </div>
      <div className="flex gap-3">
        <div className={field}>
          <label htmlFor={`${prefix}-phone`} className={label}>Teléfono</label>
          <div className="relative flex items-center">
            <span aria-hidden="true" className="absolute left-[14px] text-base text-muted">
              +52
            </span>
            <input
              id={`${prefix}-phone`}
              name="telefono"
              type="tel"
              inputMode="tel"
              placeholder="55 1234 5678"
              autoComplete="tel-national"
              defaultValue={defaults?.telefono}
              className={`w-full ${inputBase} pl-[50px] pr-3`}
            />
          </div>
        </div>
        <div className={field}>
          <label htmlFor={`${prefix}-birth`} className={label}>Fecha de nacimiento</label>
          <input
            id={`${prefix}-birth`}
            name="fechaNacimiento"
            type="date"
            required
            autoComplete="bday"
            defaultValue={defaults?.fechaNacimiento}
            className={`w-full ${inputBase} px-3`}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${prefix}-gender`} className={label}>
          Género <span className="font-normal text-muted">(opcional)</span>
        </label>
        <select
          id={`${prefix}-gender`}
          name="genero"
          defaultValue={defaults?.genero ?? ""}
          className={inputClass}
        >
          <option value="">Prefiero no decirlo</option>
          <option value="F">Femenino</option>
          <option value="M">Masculino</option>
          <option value="O">Otro</option>
        </select>
      </div>
    </>
  );
}

/** Lee los datos personales de un formulario que usa `CamposDatosPersonales`. */
export function leeDatosPersonales(data: FormData): DatosPersonales {
  const text = (name: keyof DatosPersonales) => String(data.get(name) ?? "");
  return {
    nombre: text("nombre"),
    apellidoPaterno: text("apellidoPaterno"),
    apellidoMaterno: text("apellidoMaterno"),
    fechaNacimiento: text("fechaNacimiento"),
    telefono: text("telefono"),
    genero: text("genero"),
  };
}
