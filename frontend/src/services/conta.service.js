import { api } from "./api";

/** UC001 — cria a conta. Retorna { conta: { id, nome, email }, token }. */
export function cadastrar({ nome, email, senha }) {
  return api("/conta/cadastro", {
    metodo: "POST",
    corpo: { nome, email, senha },
    ignorarNaoAutorizado: true,
  });
}

/** UC002 — autentica. Retorna { conta: { id, nome, email }, token }. */
export function entrar({ email, senha }) {
  return api("/conta/login", {
    metodo: "POST",
    corpo: { email, senha },
    ignorarNaoAutorizado: true,
  });
}
