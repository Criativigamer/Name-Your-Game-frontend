"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { definirToken, registrarNaoAutorizado } from "@/services/api";
import * as contaService from "@/services/conta.service";

const CHAVE = "nyg:sessao";
const AuthContext = createContext(null);

/** Lê a sessão salva no navegador ({ conta, token } ou null). */
function lerSessao() {
  try {
    return JSON.parse(window.localStorage.getItem(CHAVE));
  } catch {
    return null;
  }
}

/** Contexto da conta logada: cadastrar, entrar, sair (RFF001 / RFF006). */
export function AuthProvider({ children }) {
  const [conta, setConta] = useState(null);
  const [pronto, setPronto] = useState(false); // false até restaurar a sessão

  // Restaura a sessão ao abrir o site
  useEffect(() => {
    const sessao = lerSessao();
    if (sessao?.conta) {
      setConta(sessao.conta);
      definirToken(sessao.token);
    }
    setPronto(true);
  }, []);

  /** Salva a sessão em memória e no navegador. */
  const iniciarSessao = useCallback((dados) => {
    const novaConta = dados.conta ?? dados;
    const novoToken = dados.token ?? null;
    definirToken(novoToken);
    setConta(novaConta);
    window.localStorage.setItem(CHAVE, JSON.stringify({ conta: novaConta, token: novoToken }));
  }, []);

  /** UCF001 — cria a conta e já entra nela. */
  const cadastrar = useCallback(
    async (campos) => {
      const dados = await contaService.cadastrar(campos);
      // Backends que não devolvem sessão no cadastro: faz o login em seguida
      iniciarSessao(dados?.conta ? dados : await contaService.entrar(campos));
    },
    [iniciarSessao]
  );

  /** UCF002 — autentica com e-mail e senha. */
  const entrar = useCallback(
    async (campos) => iniciarSessao(await contaService.entrar(campos)),
    [iniciarSessao]
  );

  /** RFF006 — limpa token, conta e sessão salva (o RunProvider limpa a run sozinho). */
  const sair = useCallback(() => {
    definirToken(null);
    setConta(null);
    window.localStorage.removeItem(CHAVE);
  }, []);

  // Se o backend responder 401 em qualquer requisição, a sessão acabou
  const router = useRouter();
  useEffect(() => {
    registrarNaoAutorizado(() => {
      sair();
      router.replace("/login");
    });
    return () => registrarNaoAutorizado(null);
  }, [sair, router]);

  const valor = useMemo(
    () => ({ conta, pronto, cadastrar, entrar, sair }),
    [conta, pronto, cadastrar, entrar, sair]
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

/** Acesso ao contexto de autenticação. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return ctx;
}

/** Para páginas privadas: redireciona para /login quando não há conta. */
export function useProtegido() {
  const auth = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (auth.pronto && !auth.conta) router.replace("/login");
  }, [auth.pronto, auth.conta, router]);
  return { ...auth, liberado: auth.pronto && Boolean(auth.conta) };
}
