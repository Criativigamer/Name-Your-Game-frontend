"use client";

import { useState } from "react";
import * as skillService from "@/services/skill.service";
import CampoTexto from "./CampoTexto";
import UploadImagem from "./UploadImagem";

/**
 * Painel de uma skill (UCF006), como no protótipo:
 *   nome (editável) → imagem (upload) → efeito (somente leitura).
 * É usado dentro de um <Modal> na batalha e solto na página /skill/[skillId].
 *
 * - aoSalvar(skillAtualizada): chamado depois do PATCH
 * - aoUsar: se existir, mostra o botão "Usar skill"
 * - motivoBloqueio: texto exibido quando a skill não pode ser usada agora
 */
export default function SkillPainel({ skill, aoSalvar, aoUsar, podeUsar = false, motivoBloqueio, aoFechar }) {
  const [nome, setNome] = useState(skill.nome ?? "");
  const [img, setImg] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  const alterado = nome.trim() !== (skill.nome ?? "") || img !== null;

  /** Envia nome/imagem alterados e devolve a skill atualizada ao pai. */
  async function salvar() {
    if (!nome.trim()) {
      setErro("Dê um nome para a skill.");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      const resposta = await skillService.atualizar(skill.id, { nome: nome.trim(), img });
      setImg(null);
      aoSalvar?.({ ...skill, ...(resposta?.skill ?? resposta), nome: resposta?.nome ?? nome.trim() });
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="skill-painel">
      <CampoTexto
        rotulo="Nome da skill"
        ocultarRotulo
        valor={nome}
        onChange={setNome}
        maxLength={30}
        placeholder="Nome da skill"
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
          <button type="button" className="botao" onClick={aoFechar}>
            Fechar
          </button>
        )}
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
