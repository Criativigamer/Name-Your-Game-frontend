import { API_URL } from "@/services/api";

export const TIPOS_PERMITIDOS = ["image/png", "image/jpeg", "image/gif", "image/webp"];
export const TAMANHO_MAXIMO_MB = 5;
export const PLACEHOLDER = "/placeholder.png";

/** RNFF004 — valida tipo e tamanho antes do envio. Retorna { ok, erro? }. */
export function validarImagem(arquivo) {
  if (!arquivo) return { ok: false, erro: "Nenhum arquivo selecionado." };
  if (!TIPOS_PERMITIDOS.includes(arquivo.type)) {
    return { ok: false, erro: "Use uma imagem PNG, JPG, GIF ou WEBP." };
  }
  if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
    return { ok: false, erro: `A imagem deve ter no máximo ${TAMANHO_MAXIMO_MB} MB.` };
  }
  return { ok: true };
}

/**
 * Converte o caminho salvo no banco (/uploads/<contaId>/<uuid>.ext) em URL final.
 * URLs absolutas e blob:/data: passam direto; vazio vira o placeholder (RNFF005).
 */
export function urlImagem(caminho) {
  if (!caminho) return PLACEHOLDER;
  if (/^(https?:|blob:|data:)/.test(caminho) || caminho === PLACEHOLDER) return caminho;
  return `${API_URL}${caminho.startsWith("/") ? "" : "/"}${caminho}`;
}

/** RNFF003 — baixa as imagens antecipadamente para evitar flicker nas trocas de sprite. */
export function precarregar(caminhos) {
  if (typeof window === "undefined") return;
  for (const caminho of caminhos) {
    if (!caminho) continue;
    const img = new window.Image();
    img.src = urlImagem(caminho);
  }
}

/** Gera o `tipo` do inimigo a partir do nome ("Slime Verde!" → "slime-verde"). */
export function gerarTipo(nome) {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
