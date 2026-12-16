"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import * as enemyService from "@/services/enemy.service";
import { gerarTipo } from "@/utils/imagem";
import CampoTexto from "@/components/CampoTexto";
import UploadImagem from "@/components/UploadImagem";

const TIPOS_CATALOGO = [
  { codigo: "slime", rotulo: "Slime (Onda 1)" },
  { codigo: "goblin", rotulo: "Goblin (Onda 2)" },
  { codigo: "esqueleto", rotulo: "Esqueleto (Onda 3)" },
];

/**
 * Formulário "New Enemy" (UCF003 / RF003):
 * Salva o template de personalização do tipo na conta (reutilizado automaticamente nas ondas)
 * e atualiza o inimigo ativo na run caso ele seja do mesmo tipo.
 */
function FormularioInimigo() {
  const { liberado } = useProtegido();
  const router = useRouter();
  const runId = useSearchParams().get("runId");

  const [tipoSelecionado, setTipoSelecionado] = useState("slime");
  const [nome, setNome] = useState("");
  const [imgIdle, setImgIdle] = useState(null);
  const [imgAct, setImgAct] = useState(null);
  const [buscaExistente, setBuscaExistente] = useState({ tipo: null, dados: null });
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const tipo = tipoSelecionado || gerarTipo(nome);
  const existente = buscaExistente.tipo === tipo ? buscaExistente.dados : null;

  // RFF004 — procura um template já salvo na conta para este tipo
  useEffect(() => {
    if (!liberado || !tipo) return;
    const controle = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const achado = await enemyService.buscarPorTipo(tipo, controle.signal);
        setBuscaExistente({ tipo, dados: achado });
      } catch {
        /* a busca é só um atalho; falhas não bloqueiam o salvamento */
      }
    }, 300);
    return () => {
      clearTimeout(espera);
      controle.abort();
    };
  }, [tipo, liberado]);

  async function enviar(evento) {
    evento.preventDefault();
    if (!runId) return setErro("Acesse esta tela a partir de uma run para salvar a personalização.");
    if (!tipo) return setErro("Selecione ou informe um tipo de inimigo.");
    if (!nome.trim() && !imgIdle && !imgAct && !existente) {
      return setErro("Informe um nome ou envie uma imagem para personalizar o inimigo.");
    }

    setEnviando(true);
    setErro(null);
    try {
      await enemyService.criar({
        runId,
        nome: nome.trim(),
        tipo,
        imgIdle,
        imgAct,
      });
      router.push(`/run/${runId}`);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  if (!liberado) return <main className="centro"><p>Carregando…</p></main>;

  return (
    <main className="tela-inimigo">
      <form className="inimigo-form" onSubmit={enviar}>
        <h1 className="inimigo-form__titulo">New Enemy</h1>

        <p className="aviso">
          A personalização salva o modelo deste tipo na sua conta (reutilizado automaticamente nas próximas ondas)
          e atualiza imediatamente o inimigo ativo caso ele seja do mesmo tipo.
        </p>

        <section className="inimigo-form__bloco">
          <span className="inimigo-form__rotulo">Tipo de inimigo:</span>
          <div className="atalhos-tipo">
            {TIPOS_CATALOGO.map((t) => (
              <button
                key={t.codigo}
                type="button"
                className={`botao ${tipoSelecionado === t.codigo ? "botao--primario" : ""}`}
                onClick={() => setTipoSelecionado(t.codigo)}
              >
                {t.rotulo}
              </button>
            ))}
          </div>
          <CampoTexto
            rotulo="Nome:"
            variante="linha"
            valor={nome}
            onChange={setNome}
            maxLength={40}
            placeholder={existente?.nome ? `Atual: ${existente.nome}` : "Nome personalizado"}
          />
        </section>

        <section className="inimigo-form__bloco">
          <h2 className="inimigo-form__rotulo">Aparência:</h2>
          {existente && (
            <p className="aviso">
              Já existe um modelo salvo para “{tipo}” (“{existente.nome}”). Sem novos arquivos, as imagens já salvas serão reutilizadas.
            </p>
          )}
          <UploadImagem
            key={`idle-${tipo}-${existente?.img_idle ?? "none"}`}
            rotulo="Enviar aparência (idle)"
            atual={existente?.img_idle}
            onChange={setImgIdle}
          />
          <UploadImagem
            key={`act-${tipo}-${existente?.img_act ?? "none"}`}
            rotulo="Imagem de ataque (act — opcional)"
            atual={existente?.img_act}
            onChange={setImgAct}
            compacto
          />
        </section>

        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="acoes">
          <Link className="botao" href={runId ? `/run/${runId}` : "/runs"}>Cancelar</Link>
          <button className="botao botao--primario" disabled={enviando}>
            {enviando ? "Salvando…" : "Salvar modelo do inimigo"}
          </button>
        </div>
      </form>
    </main>
  );
}

/** useSearchParams exige <Suspense> no App Router. */
export default function NovoInimigo() {
  return (
    <Suspense fallback={<main className="centro"><p>Carregando…</p></main>}>
      <FormularioInimigo />
    </Suspense>
  );
}
