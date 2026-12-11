"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import * as enemyService from "@/services/enemy.service";
import { gerarTipo } from "@/utils/imagem";
import CampoTexto from "@/components/CampoTexto";
import UploadImagem from "@/components/UploadImagem";

/** Formulário "New Enemy" (UCF003): Nome + Aparência, reaproveitando tipos já enviados (RFF004). */
function FormularioInimigo() {
  const { liberado } = useProtegido();
  const router = useRouter();
  const runId = useSearchParams().get("runId");

  const [nome, setNome] = useState("");
  const [imgIdle, setImgIdle] = useState(null);
  const [imgAct, setImgAct] = useState(null);
  const [existente, setExistente] = useState(null); // inimigo do mesmo tipo já enviado
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const tipo = gerarTipo(nome);

  // RFF004 — depois de 400 ms sem digitar, procura um inimigo do mesmo tipo
  useEffect(() => {
    setExistente(null);
    if (!liberado || !tipo) return;
    const controle = new AbortController();
    const espera = setTimeout(async () => {
      try {
        setExistente(await enemyService.buscarPorTipo(tipo, controle.signal));
      } catch {
        /* a busca é só um atalho; falhas não bloqueiam o cadastro */
      }
    }, 400);
    return () => {
      clearTimeout(espera);
      controle.abort();
    };
  }, [tipo, liberado]);

  /** Cria o inimigo. Com tipo já existente, não exige novo upload. */
  async function enviar(evento) {
    evento.preventDefault();
    if (!nome.trim()) return setErro("Dê um nome ao inimigo.");
    if (!imgIdle && !existente) return setErro("Envie a aparência do inimigo.");

    setEnviando(true);
    setErro(null);
    try {
      await enemyService.criar({
        runId,
        nome: nome.trim(),
        tipo,
        // Reutilização: o backend usa os assets que já tem para este tipo
        imgIdle: existente ? null : imgIdle,
        imgAct: existente ? null : imgAct,
      });
      router.push(runId ? `/run/${runId}` : "/runs");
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

        <section className="inimigo-form__bloco">
          <CampoTexto rotulo="Nome:" variante="linha" valor={nome} onChange={setNome} maxLength={30} required />
        </section>

        <section className="inimigo-form__bloco">
          <h2 className="inimigo-form__rotulo">Aparência:</h2>
          {existente ? (
            <>
              <UploadImagem key="existente" rotulo="Aparência" atual={existente.img_idle} desabilitado />
              <p className="aviso">
                Já existe um inimigo “{existente.nome}” neste tipo. A imagem e o nome enviados serão reutilizados.
              </p>
            </>
          ) : (
            <>
              <UploadImagem rotulo="Enviar aparência" onChange={setImgIdle} />
              <UploadImagem rotulo="Imagem de ataque (opcional)" onChange={setImgAct} compacto />
            </>
          )}
        </section>

        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="acoes">
          <Link className="botao" href={runId ? `/run/${runId}` : "/runs"}>Cancelar</Link>
          <button className="botao botao--primario" disabled={enviando}>{enviando ? "Criando…" : "Criar inimigo"}</button>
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
