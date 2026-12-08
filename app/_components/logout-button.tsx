"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { UserIcon } from "./icons";

export function LogoutButton({ className }: { className: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    await api.logout();
    router.replace("/");
  }

  return (
    <button type="button" onClick={logout} disabled={busy} className={`cursor-pointer ${className}`}>
      <UserIcon />
      Cuenta
    </button>
  );
}
