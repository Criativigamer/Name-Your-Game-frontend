/**
 * Camada base de comunicação com o backend Express.
 * Todos os *.service.js passam por aqui.
 */

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333"
).replace(/\/$/, "");

let token = null;
let aoNaoAutorizado = null;

/** Guarda (ou limpa) o token enviado no header Authorization em toda requisição. */
export function definirToken(novoToken) {
  token = novoToken ?? null;
}

/** Registra o callback chamado quando o backend responde 401 (sessão expirada). */
export function registrarNaoAutorizado(callback) {
  aoNaoAutorizado = callback;
}

/** Erro padronizado da API: carrega o status HTTP e o corpo da resposta. */
export class ApiError extends Error {
  constructor(mensagem, status = 0, dados = null) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.dados = dados;
  }
}

/**
 * Converte um objeto simples em FormData (multipart).
 * Ignora null/undefined; Files são enviados como arquivo.
 */
export function criarFormData(campos) {
  const form = new FormData();
  for (const [chave, valor] of Object.entries(campos)) {
    if (valor === null || valor === undefined) continue;
    form.append(chave, valor);
  }
  return form;
}

/** Lê o corpo da resposta como JSON (ou null quando vazio / não-JSON). */
async function lerCorpo(resposta) {
  if (resposta.status === 204) return null;
  const texto = await resposta.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return { mensagem: texto };
  }
}

/**
 * fetch base: monta URL, headers, credenciais (RFF006) e trata erros.
 * `corpo` pode ser um objeto (vira JSON) ou FormData (multipart).
 */
export async function api(
  caminho,
  { metodo = "GET", corpo, sinal, ignorarNaoAutorizado = false } = {}
) {
  const headers = {};
  let body;

  if (corpo instanceof FormData) {
    body = corpo; // o navegador define o boundary do multipart
  } else if (corpo !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(corpo);
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers,
      body,
      credentials: "include", // cookie de sessão, se o backend usar
      signal: sinal,
    });
  } catch (e) {
    if (e?.name === "AbortError") throw e;
    throw new ApiError("Não foi possível conectar ao servidor.");
  }

  const dados = await lerCorpo(resposta);

  if (!resposta.ok) {
    if (resposta.status === 401 && !ignorarNaoAutorizado) aoNaoAutorizado?.();
    const mensagem =
      dados?.erro ?? dados?.error ?? dados?.mensagem ?? dados?.message ?? `Erro ${resposta.status}`;
    throw new ApiError(mensagem, resposta.status, dados);
  }
  return dados;
}
