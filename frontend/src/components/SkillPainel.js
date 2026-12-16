"use client";

import { useState } from "react";
import * as skillService from "@/services/skill.service";
import CampoTexto from "./CampoTexto";
import UploadImagem from "./UploadImagem";

/**
 * Painel de uma skill (UCF006):
 *   nome (editável; vazio = padrão do catálogo) → imagem (upload) → efeito (somente leitura).
 * Usado dentro de um <Modal> na batalha e solto na página /skill/[skillId].
 */
export default function SkillPainel({ skill, aoSalvar, aoUsar, podeUsar = false, motivoBloqueio, aoFechar }) {
  const [nome, setNome] = useState(skill.nome ?? "");
  const [img, setImg] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  const alterado = nome.trim() !== (skill.nome ?? "") || img !== null;

  async function enviar(nomeEnvio) {
    setSalvando(true);
    setErro(null);
    try {
      const resposta = await skillService.atualizar(skill.id, { nome: nomeEnvio, img });
      const atualizada = resposta?.skill ?? resposta;
      setImg(null);
      setNome(atualizada?.nome ?? nomeEnvio);
      aoSalvar?.({ ...skill, ...atualizada });
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  function salvar() {
    return enviar(nome.trim());
  }

  function usarPadrao() {
    return enviar("");
  }

  return (
    <div className="skill-painel">
      <CampoTexto
        rotulo="Nome da skill"
        ocultarRotulo
        valor={nome}
        onChange={setNome}
        maxLength={40}
        placeholder="Nome da skill (vazio = padrão)"
        className="skill-painel__nome"
      />

      {/* key remonta o upload quando a imagem salva muda, limpando o preview antigo */}
      <UploadImagem key={skill.img ?? "sem-imagem"} rotulo="Imagem da skill" atual={skill.img} onChange={setImg} />

      <dl className="skill-painel__efeito" aria-label="Efeito da skill (não editável)">
        <div>
          <dt>Dano</dt>
          <dd>{skill.dmg ?? 0}</dd>
        </div>
        <div>
          <dt>Custo</dt>
          <dd>{skill.cost ?? 0} MP</dd>
        </div>
        <p>{skill.descricao || "Sem descrição de efeito."}</p>
      </dl>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {!podeUsar && aoUsar && motivoBloqueio && <p className="aviso">{motivoBloqueio}</p>}

      <div className="acoes">
        {aoFechar && (
          <button type="button" className="botao" onClick={aoFechar} disabled={salvando}>
            Fechar
          </button>
        )}
        <button type="button" className="botao" onClick={usarPadrao} disabled={salvando}>
          Nome padrão
        </button>
        <button type="button" className="botao" onClick={salvar} disabled={!alterado || salvando}>
          {salvando ? "Salvando…" : "Salvar alterações"}
        </button>
        {aoUsar && (
          <button type="button" className="botao botao--primario" onClick={aoUsar} disabled={!podeUsar}>
            Usar skill
          </button>
        )}
      </div>
    </div>
  );
}
