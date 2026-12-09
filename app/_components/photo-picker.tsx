"use client";

import { useEffect, useState } from "react";
import { validatePhoto } from "@/lib/registro";
import { CameraIcon, UserIcon } from "./icons";

export function PhotoPicker({
  onChange,
  initialUrl = "",
  optional = true,
}: {
  onChange: (file: File | null) => void;
  /** Foto ya guardada: se muestra hasta que se elija una nueva. */
  initialUrl?: string;
  optional?: boolean;
}) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => URL.revokeObjectURL(photoUrl), [photoUrl]);

  const shownUrl = photoUrl || initialUrl;

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-[76px] w-[76px] flex-none items-center justify-center overflow-hidden rounded-[38px] border-[1.5px] border-dashed border-line-strong bg-field">
        {shownUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shownUrl}
            alt="Vista previa de tu foto de perfil"
            className="h-full w-full object-cover"
          />
        ) : (
          <UserIcon size={30} strokeWidth={1.7} className="text-hint" />
        )}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <p className="text-sm font-medium">
          Foto de perfil{" "}
          {optional && <span className="font-normal text-muted">(opcional)</span>}
        </p>
        <label
          htmlFor="reg-photo"
          className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-line-strong bg-surface px-[14px] text-sm font-semibold text-ink"
        >
          <CameraIcon className="text-accent" />
          {shownUrl ? "Cambiar foto" : "Subir foto"}
        </label>
        <input
          id="reg-photo"
          type="file"
          accept="image/png,image/jpeg"
          aria-describedby={error ? "reg-photo-error" : undefined}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const problem = validatePhoto(f);
            setError(problem);
            setPhotoUrl(problem ? "" : URL.createObjectURL(f));
            onChange(problem ? null : f);
            if (problem) e.target.value = "";
          }}
          className="absolute h-px w-px opacity-0"
        />
        {error && (
          <p id="reg-photo-error" role="alert" className="text-[13px] text-red-400">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
