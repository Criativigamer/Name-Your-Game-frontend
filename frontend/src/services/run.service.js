import { api } from "./api";

/** Lista as runs da conta logada. */
export function listar() {
  return api("/run");
}

/** UC004 — começa uma run nova. */
export function criar() {
  return api("/run", { metodo: "POST", corpo: {} });
}

/** UC005 — estado completo da run (personagens, inimigo, skills, turno). */
export function obter(runId) {
  return api(`/run/${runId}`);
}

/** UC005 — reativa uma run pausada ou resetada. */
export function continuar(runId) {
  return api(`/run/${runId}/continue`, { metodo: "POST", corpo: {} });
}

/** Pausa uma run ativa. */
export function pausar(runId) {
  return api(`/run/${runId}/pause`, { metodo: "PATCH", corpo: {} });
}

/** UC006 — apaga os uploads da run e volta ao padrão. */
export function resetar(runId) {
  return api(`/run/${runId}/reset`, { metodo: "POST", corpo: {} });
}

/**
 * RF006 — o jogador usa uma skill; o backend resolve o turno do jogador
 * e o do inimigo (IA). Resposta esperada:
 *   { run: <estado novo>, eventos: [{ lado, atorId, skillId, alvoId, dano }] }
 */
export function jogarTurno(runId, { personagemId, skillId }) {
  return api(`/run/${runId}/turno`, {
    metodo: "POST",
    corpo: { personagemId, skillId },
  });
}
