"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { definirToken, registrarNaoAutorizado } from "@/services/api";
import * as contaService from "@/services/conta.service";

const CHAVE = "nyg:sessao";
const AuthContext = createContext(null);

const SERVIDOR = Object.freeze({ pronto: false, conta: null, token: null });
let snapshotCliente = null;
const ouvintes = new Set();

function emitir() {
  for (const fn of ouvintes) fn();
}

function lerSnapshotCliente() {
  if (snapshotCliente) return snapshotCliente;
  let salvo = null;
  try {
    salvo = JSON.parse(window.localStorage.getItem(CHAVE));
  } catch {
    salvo = null;
  }
  const conta = salvo?.conta ?? null;
  const token = salvo?.token ?? null;
  definirToken(token);
  snapshotCliente = Object.freeze({ pronto: true, conta, token });
  return snapshotCliente;
}

function atualizarSessao(novaConta, novoToken) {
  definirToken(novoToken);
  if (novaConta) {
    window.localStorage.setItem(CHAVE, JSON.stringify({ conta: novaConta, token: novoToken }));
  } else {
    window.localStorage.removeItem(CHAVE);
  }
  snapshotCliente = Object.freeze({ pronto: true, conta: novaConta, token: novoToken });
  emitir();
}

function assinar(callback) {
  ouvintes.add(callback);
  return () => ouvintes.delete(callback);
}

/** Contexto da conta logada: cadastrar, entrar, sair (RFF001 / RFF006). */
export function AuthProvider({ children }) {
  const { conta, pronto } = useSyncExternalStore(assinar, lerSnapshotCliente, () => SERVIDOR);

  const iniciarSessao = useCallback((dados) => {
    const novaConta = dados.conta ?? dados;
    const novoToken = dados.token ?? null;
    atualizarSessao(novaConta, novoToken);
  }, []);

  /** UCF001 — cria a conta (backend já devolve { conta, token }). */
  const cadastrar = useCallback(
    async (campos) => {
      const dados = await contaService.cadastrar(campos);
      iniciarSessao(dados);
    },
    [iniciarSessao]
  );

  /** UCF002 — autentica com e-mail e senha. */
  const entrar = useCallback(
    async (campos) => iniciarSessao(await contaService.entrar(campos)),
    [iniciarSessao]
  );

  /** RFF006 — limpa token, conta e sessão salva. */
  const sair = useCallback(() => {
    atualizarSessao(null, null);
  }, []);

  // Se o backend responder 401 em rota protegida, a sessão acabou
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
