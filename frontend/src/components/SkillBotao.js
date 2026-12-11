import { urlImagem } from "@/utils/imagem";
import css from "./SkillBotao.module.css";

/**
 * Botão de uma skill: miniatura + nome (RFF002/RFF005).
 * - variante: "personagem" (azul) ou "inimigo" (azul claro)
 * - indisponivel: visual apagado (sem MP, fora do turno...) mas ainda abre o painel
 * - desabilitado: bloqueia o clique (ação em andamento)
 */
export default function SkillBotao({
  nome,
  img,
  variante = "personagem",
  indisponivel = false,
  desabilitado = false,
  deslocamento = 0,
  onClick,
}) {
  return (
    <button
      type="button"
      className={`${css.botao} ${css[variante]} ${indisponivel ? css.indisponivel : ""}`}
      style={{ "--deslocamento": deslocamento }}
      disabled={desabilitado}
      onClick={onClick}
    >
      {img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={css.icone} src={urlImagem(img)} alt="" />
      )}
      <span className={css.nome}>{nome || "Nomear skill"}</span>
    </button>
  );
}
