"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

/** Página inicial: manda para /runs (logado) ou /login. */
export default function Inicio() {
  const { conta, pronto } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (pronto) router.replace(conta ? "/runs" : "/login");
  }, [pronto, conta, router]);

  return <main className="centro"><p>Carregando…</p></main>;
}
