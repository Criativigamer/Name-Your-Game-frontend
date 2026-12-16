"use client";

import { useState } from "react";
import * as personagemService from "@/services/personagem.service";
import CampoTexto from "./CampoTexto";
import UploadImagem from "./UploadImagem";

/**
 * Edita o nome e os três sprites do personagem (RF001):
 * parado (idle), agindo (act) e derrotado (down).
 * Deixar o nome vazio (ou clicar em "Usar nome padrão") restaura o nome do catálogo.
 */
export default function PersonagemPainel({ personagem, aoSalvar, aoFechar }) {
  const [nome, setNome] = useState(personagem.nome ?? "");
  const [imgIdle, setImgIdle] = useState(null);
  const [imgAct, setImgAct] = useState(null);
  const [imgDown, setImgDown] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  async function enviar(nomeEnvio) {
    setSalvando(true);
    setErro(null);
    try {
      const resposta = await personagemService.atualizar(personagem.id, {
        nome: nomeEnvio,
        imgIdle,
        imgAct,
        imgDown,
      });
      const atualizado = resposta?.personagem ?? resposta;
      aoSalvar({ ...personagem, ...atualizado });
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
    setNome("");
    return enviar("");
  }

  return (
    <div className="skill-painel">
      <h2 className="modal-titulo">Personagem</h2>
      <CampoTexto
        rotulo="Nome (vazio = padrão do catálogo)"
        valor={nome}
        onChange={setNome}
        maxLength={40}
        placeholder="Deixe vazio para usar o nome padrão"
      />
      <UploadImagem rotulo="Parado (idle)" atual={personagem.img_idle} onChange={setImgIdle} compacto />
      <UploadImagem rotulo="Agindo (act) — opcional" atual={personagem.img_act} onChange={setImgAct} compacto />
      <UploadImagem rotulo="Derrotado (down) — opcional" atual={personagem.img_down} onChange={setImgDown} compacto />

      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes">
        <button type="button" className="botao" onClick={aoFechar} disabled={salvando}>
          Fechar
        </button>
        <button type="button" className="botao" onClick={usarPadrao} disabled={salvando}>
          Usar nome padrão
        </button>
        <button type="button" className="botao botao--primario" onClick={salvar} disabled={salvando}>
          {salvando ? "Salvando…" : "Salvar alterações"}
        </button>
      </div>
    </div>
  );
}
