import { api } from "./api";

/** Lista as runs da conta logada. */
export function listar() {
  return api("/runs");
}

/** UC004 — começa uma run nova. */
export function criar() {
  return api("/runs", { metodo: "POST", corpo: {} });
}

/** UC005 — estado completo da run (personagens, inimigo, skills, turno). */
export function obter(runId) {
  return api(`/runs/${runId}`);
}

/** UC006 — apaga os uploads da run e volta ao padrão. */
export function resetar(runId) {
  return api(`/runs/${runId}/resetar`, { metodo: "POST", corpo: {} });
}

/**
 * RF006 — o jogador usa uma skill; o backend resolve o turno do jogador
 * e o do inimigo (IA). Resposta esperada:
 *   { run: <estado novo>, eventos: [{ lado, atorId, skillId }] }
 */
export function jogarTurno(runId, { personagemId, skillId }) {
  return api(`/runs/${runId}/turno`, {
    metodo: "POST",
    corpo: { personagemId, skillId },
  });
}
