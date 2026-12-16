"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const RunContext = createContext(null);

/**
 * Guarda o estado da run ativa (personagens, inimigo, skills, turno).
 * Ao deslogar, o valor exposto volta imediatamente a null para nenhum dado vazar entre contas (RFF006).
 */
export function RunProvider({ children }) {
  const { conta } = useAuth();
  const [run, setRun] = useState(null);

  const valor = useMemo(
    () => ({
      run: conta ? run : null,
      definirRun: setRun,
      limparRun: () => setRun(null),
    }),
    [conta, run]
  );
  return <RunContext.Provider value={valor}>{children}</RunContext.Provider>;
}

/** Acesso ao contexto da run ativa. */
export function useRun() {
  const ctx = useContext(RunContext);
  if (!ctx) throw new Error("useRun deve ser usado dentro de <RunProvider>.");
  return ctx;
}
