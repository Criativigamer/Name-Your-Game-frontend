import { api, criarFormData } from "./api";

/** RF001 — atualiza nome e/ou imagens do personagem (multipart). */
export function atualizar(id, { nome, imgIdle, imgAct, imgDown }) {
  return api(`/personagens/${id}`, {
    metodo: "PATCH",
    corpo: criarFormData({
      nome,
      img_idle: imgIdle,
      img_act: imgAct,
      img_down: imgDown,
    }),
  });
}
