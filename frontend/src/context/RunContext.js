"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const RunContext = createContext(null);

/**
 * Guarda o estado da run ativa (personagens, inimigo, skills, turno).
 * É descartado ao deslogar para nenhum dado vazar entre contas (RFF006).
 */
export function RunProvider({ children }) {
  const { conta } = useAuth();
  const [run, setRun] = useState(null);

  useEffect(() => {
    if (!conta) setRun(null);
  }, [conta]);

  const valor = useMemo(
    () => ({ run, definirRun: setRun, limparRun: () => setRun(null) }),
    [run]
  );
  return <RunContext.Provider value={valor}>{children}</RunContext.Provider>;
}

/** Acesso ao contexto da run ativa. */
export function useRun() {
  const ctx = useContext(RunContext);
  if (!ctx) throw new Error("useRun deve ser usado dentro de <RunProvider>.");
  return ctx;
}
