export function Screen({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`mx-auto flex min-h-dvh w-full max-w-[390px] flex-col bg-bg font-sans text-ink ${className}`}
    >
      {children}
    </div>
  );
}

export const inputBase =
  "h-12 rounded-xl border border-line-strong bg-field text-base text-ink";
export const inputClass = `${inputBase} px-[14px]`;
export const card =
  "flex flex-col rounded-[14px] border border-line bg-surface p-4";
export const primaryButton =
  "flex items-center justify-center rounded-xl bg-accent text-base font-semibold text-bg";
