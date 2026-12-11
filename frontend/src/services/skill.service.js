import { api, criarFormData } from "./api";

/** Busca uma skill (nome, img, dmg, cost, descricao). */
export function obter(id) {
  return api(`/skills/${id}`);
}

/** RF001 — só nome e imagem são editáveis; dmg/cost/descricao ficam de fora. */
export function atualizar(id, { nome, img }) {
  return api(`/skills/${id}`, {
    metodo: "PATCH",
    corpo: criarFormData({ nome, img }),
  });
}
