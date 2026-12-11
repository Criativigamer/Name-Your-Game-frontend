"use client";

import { useState } from "react";
import * as personagemService from "@/services/personagem.service";
import CampoTexto from "./CampoTexto";
import UploadImagem from "./UploadImagem";

/**
 * Edita o nome e os três sprites do personagem (RF001):
 * parado (idle), agindo (act) e derrotado (down).
 * act e down são opcionais: sem upload, usam o idle (RNFF005).
 */
export default function PersonagemPainel({ personagem, aoSalvar, aoFechar }) {
  const [nome, setNome] = useState(personagem.nome ?? "");
  const [imgIdle, setImgIdle] = useState(null);
  const [imgAct, setImgAct] = useState(null);
  const [imgDown, setImgDown] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  /** Envia as alterações e devolve o personagem atualizado ao pai. */
  async function salvar() {
    if (!nome.trim()) {
      setErro("Dê um nome ao personagem.");
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      const resposta = await personagemService.atualizar(personagem.id, {
        nome: nome.trim(),
        imgIdle,
        imgAct,
        imgDown,
      });
      aoSalvar({ ...personagem, ...(resposta?.personagem ?? resposta), nome: resposta?.nome ?? nome.trim() });
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="skill-painel">
      <h2 className="modal-titulo">Personagem</h2>
      <CampoTexto rotulo="Nome" valor={nome} onChange={setNome} maxLength={30} />
      <UploadImagem rotulo="Parado (idle)" atual={personagem.img_idle} onChange={setImgIdle} compacto />
      <UploadImagem rotulo="Agindo (act) — opcional" atual={personagem.img_act} onChange={setImgAct} compacto />
      <UploadImagem rotulo="Derrotado (down) — opcional" atual={personagem.img_down} onChange={setImgDown} compacto />

      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes">
        <button type="button" className="botao" onClick={aoFechar}>
          Fechar
        </button>
        <button type="button" className="botao botao--primario" onClick={salvar} disabled={salvando}>
          {salvando ? "Salvando…" : "Salvar alterações"}
        </button>
      </div>
    </div>
  );
}
