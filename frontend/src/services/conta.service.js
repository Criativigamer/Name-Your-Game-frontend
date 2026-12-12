import { api } from "./api";

/** UC001 — cria a conta. Retorna { conta, token? }. */
export function cadastrar({ nome, email, senha }) {
  return api("/conta/cadastro", { metodo: "POST", corpo: { nome, email, senha } });
}

/** UC002 — autentica. Retorna { conta, token? }. */
export function entrar({ email, senha }) {
  return api("/conta/login", { metodo: "POST", corpo: { email, senha } });
}
