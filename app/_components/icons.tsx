type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
};

function Icon({
  size,
  strokeWidth,
  className,
  children,
}: IconProps & { size: number; strokeWidth: number; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function LogoMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="8" stroke="#EDEDEA" strokeWidth="2" />
      <path d="M9 11h10l-1 9H10l-1-9Z" stroke="#EDEDEA" strokeWidth="2" strokeLinejoin="round" />
      <path d="M11.5 11V9.5a2.5 2.5 0 0 1 5 0V11" stroke="#EDEDEA" strokeWidth="2" />
    </svg>
  );
}

export function Brand() {
  return (
    <span className="font-display text-[20px] font-semibold tracking-[-0.01em]">
      Tienda
    </span>
  );
}

export function ChevronLeft() {
  return (
    <Icon size={22} strokeWidth={2}>
      <path d="m15 18-6-6 6-6" />
    </Icon>
  );
}

export function CameraIcon({ size = 18, strokeWidth = 1.9, className }: IconProps) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} className={className}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" />
      <circle cx="12" cy="12.5" r="3.2" />
    </Icon>
  );
}

export function UserIcon({ size = 22, strokeWidth = 1.9, className }: IconProps) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} className={className}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </Icon>
  );
}

export function BagIcon({ size = 22, strokeWidth = 1.8, className }: IconProps) {
  return (
    <Icon size={size} strokeWidth={strokeWidth} className={className}>
      <path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </Icon>
  );
}

export function ImageIcon({ size = 24, className }: IconProps) {
  return (
    <Icon size={size} strokeWidth={1.5} className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m21 16-5-5-9 9" />
    </Icon>
  );
}

export function PlusIcon({ size = 20, strokeWidth = 2.2 }: IconProps) {
  return (
    <Icon size={size} strokeWidth={strokeWidth}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}
