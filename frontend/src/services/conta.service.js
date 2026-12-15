import { api } from "./api";

/** UC001 — cria a conta. Retorna { conta, token? }. */
export function cadastrar({ userName, email, senha }) {
  return api("/conta/cadastro", { metodo: "POST", corpo: { userName, email, senha } });
}

/** UC002 — autentica. Retorna { conta, token? }. */
export function entrar({ email, senha }) {
  return api("/conta/login", { metodo: "POST", corpo: { email, senha } });
}
