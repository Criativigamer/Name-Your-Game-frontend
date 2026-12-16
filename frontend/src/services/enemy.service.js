import { api, criarFormData } from "./api";

/** RF003 — procura um inimigo já enviado pela conta com o mesmo tipo (ou null). */
export async function buscarPorTipo(tipo, sinal) {
  try {
    return await api(`/enemies?tipo=${encodeURIComponent(tipo)}`, { sinal });
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

/**
 * UC003 / RF003 — salva a personalização do tipo na conta (multipart) e atualiza
 * o inimigo ativo da run caso seja do mesmo tipo.
 */
export function criar({ runId, nome, tipo, imgIdle, imgAct }) {
  return api("/enemies", {
    metodo: "POST",
    corpo: criarFormData({
      run_id: runId,
      nome,
      tipo,
      img_idle: imgIdle,
      img_act: imgAct,
    }),
  });
}

/** RF001 — atualiza nome e/ou sprites (img_idle, img_act) de um inimigo existente na batalha. */
export function atualizar(id, { nome, imgIdle, imgAct }) {
  return api(`/enemies/${id}`, {
    metodo: "PATCH",
    corpo: criarFormData({
      nome,
      img_idle: imgIdle,
      img_act: imgAct,
    }),
  });
}
