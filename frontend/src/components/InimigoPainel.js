"use client";

import { useState } from "react";
import Link from "next/link";
import * as enemyService from "@/services/enemy.service";
import CampoTexto from "./CampoTexto";
import UploadImagem from "./UploadImagem";

/**
 * Edita nome e sprites (idle/act) do inimigo ativo diretamente na batalha (RF001/RF003).
 * As alterações também ficam salvas como modelo deste tipo na conta.
 */
export default function InimigoPainel({ inimigo, runId, aoSalvar, aoFechar }) {
  const [nome, setNome] = useState(inimigo.nome ?? "");
  const [imgIdle, setImgIdle] = useState(null);
  const [imgAct, setImgAct] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  async function enviar(nomeEnvio) {
    setSalvando(true);
    setErro(null);
    try {
      const resposta = await enemyService.atualizar(inimigo.id, {
        nome: nomeEnvio,
        imgIdle,
        imgAct,
      });
      const atualizado = resposta?.inimigo ?? resposta;
      aoSalvar({ ...inimigo, ...atualizado });
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="skill-painel">
      <h2 className="modal-titulo">Inimigo ({inimigo.tipo ?? inimigo.codigo})</h2>
      <CampoTexto
        rotulo="Nome (vazio = padrão do catálogo)"
        valor={nome}
        onChange={setNome}
        maxLength={40}
        placeholder="Deixe vazio para usar o nome padrão"
      />
      <UploadImagem rotulo="Aparência (idle)" atual={inimigo.img_idle} onChange={setImgIdle} compacto />
      <UploadImagem rotulo="Agindo (act) — opcional" atual={inimigo.img_act} onChange={setImgAct} compacto />

      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes">
        <button type="button" className="botao" onClick={aoFechar} disabled={salvando}>
          Fechar
        </button>
        {runId && (
          <Link className="botao" href={`/inimigo/novo?runId=${runId}`}>
            Modelos por tipo
          </Link>
        )}
        <button type="button" className="botao" onClick={() => enviar("")} disabled={salvando}>
          Usar nome padrão
        </button>
        <button type="button" className="botao botao--primario" onClick={() => enviar(nome.trim())} disabled={salvando}>
          {salvando ? "Salvando…" : "Salvar alterações"}
        </button>
      </div>
    </div>
  );
}
