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

/** UC003 — cria o inimigo (multipart). Sem imagens, o backend reutiliza as do tipo. */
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
