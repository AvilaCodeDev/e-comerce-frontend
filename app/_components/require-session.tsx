"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { session } from "@/lib/session";

export function RequireSession({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!session.getToken()) {
      router.replace("/");
      return;
    }
    // localStorage solo existe en el navegador: se lee tras hidratar el cascarón estático.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
    return session.subscribe(() => router.replace("/"));
  }, [router]);

  return ready ? children : null;
}
