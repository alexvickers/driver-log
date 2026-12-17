"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** The Backup tab became Settings; keep old links and home-screen shortcuts working. */
export default function Page() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/settings");
  }, [router]);
  return null;
}
