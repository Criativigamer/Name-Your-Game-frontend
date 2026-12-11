"use client";

import { useId } from "react";
import { useUpload } from "@/hooks/useUpload";
import { TIPOS_PERMITIDOS, urlImagem } from "@/utils/imagem";
import css from "./UploadImagem.module.css";

/** Ícone de envio (seta para cima sobre uma bandeja), igual ao do protótipo. */
function IconeEnvio() {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M24 32V8M14 17l10-10 10 10M8 28v10a2 2 0 0 0 2 2h28a2 2 0 0 0 2-2V28" />
    </svg>
  );
}

/**
 * Área de upload com pré-visualização (RFF002).
 * - atual: caminho da imagem já enviada (mostrada até escolher outra)
 * - onChange(arquivo|null): avisa o formulário pai qual arquivo foi escolhido
 * - compacto: versão baixa, para uploads secundários
 */
export default function UploadImagem({ rotulo, atual, onChange, compacto = false, desabilitado = false }) {
  const id = useId();
  const { arquivo, previewUrl, erro, selecionar, limpar } = useUpload();

  /** Recebe o arquivo do input, valida e repassa ao formulário pai. */
  function aoEscolher(evento) {
    const aceito = selecionar(evento.target.files?.[0]);
    if (aceito) onChange?.(aceito);
    evento.target.value = ""; // permite escolher o mesmo arquivo de novo
  }

  /** Remove o arquivo escolhido. */
  function aoRemover() {
    limpar();
    onChange?.(null);
  }

  const imagem = previewUrl ?? (atual ? urlImagem(atual) : null);

  return (
    <div className={css.campo}>
      <label htmlFor={id} className={`${css.area} ${compacto ? css.compacto : ""}`}>
        {imagem ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={css.preview} src={imagem} alt={`Pré-visualização de ${rotulo ?? "imagem"}`} />
        ) : (
          <span className={css.vazio}>
            <IconeEnvio />
            <span>{rotulo ?? "Enviar imagem"}</span>
          </span>
        )}
        <input
          id={id}
          className={css.input}
          type="file"
          accept={TIPOS_PERMITIDOS.join(",")}
          onChange={aoEscolher}
          disabled={desabilitado}
        />
      </label>

      <div className={css.rodape}>
        {arquivo && (
          <button type="button" className={css.remover} onClick={aoRemover}>
            Remover {arquivo.name}
          </button>
        )}
        {erro && <p className="erro" role="alert">{erro}</p>}
      </div>
    </div>
  );
}
