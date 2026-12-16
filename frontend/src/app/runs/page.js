"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import * as runService from "@/services/run.service";
import ConfirmaModal from "@/components/ConfirmaModal";

const ROTULO_STATUS = { ativa: "Ativa", pausada: "Pausada", resetada: "Resetada" };

/** Formata a data de início da run (ex.: 16/12/2026). */
function formatarData(valor) {
  if (!valor) return "—";
  const texto = String(valor);
  const data = /^\d{4}-\d{2}-\d{2}$/.test(texto) ? new Date(`${texto}T00:00:00`) : new Date(texto);
  return Number.isNaN(data.getTime()) ? "—" : data.toLocaleDateString("pt-BR");
}

/** UCF004 — lista as runs da conta: começar, continuar, pausar e resetar (RFF008). */
export default function Runs() {
  const { conta, sair, liberado } = useProtegido();
  const router = useRouter();
  const [runs, setRuns] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [ocupadaId, setOcupadaId] = useState(null);
  const [paraResetar, setParaResetar] = useState(null);
  const [resetando, setResetando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      setRuns((await runService.listar()) ?? []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (!liberado) return;
    let cancelado = false;
    runService
      .listar()
      .then((dados) => {
        if (!cancelado) {
          setRuns(dados ?? []);
          setErro(null);
        }
      })
      .catch((e) => {
        if (!cancelado) setErro(e.message);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [liberado]);

  /** UC004 — cria uma run nova e abre a batalha. */
  async function comecar() {
    setErro(null);
    try {
      const nova = await runService.criar();
      router.push(`/run/${nova.id}`);
    } catch (e) {
      setErro(e.message);
    }
  }

  /** UC005 — se pausada ou resetada, reativa antes de abrir a batalha. */
  async function aoContinuar(run) {
    setErro(null);
    setOcupadaId(run.id);
    try {
      if (run.status !== "ativa") {
        await runService.continuar(run.id);
      }
      router.push(`/run/${run.id}`);
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupadaId(null);
    }
  }

  /** Pausa uma run ativa e recarrega a listagem. */
  async function aoPausar(run) {
    setErro(null);
    setOcupadaId(run.id);
    try {
      await runService.pausar(run.id);
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupadaId(null);
    }
  }

  /** UC006 — depois da confirmação, reseta a run e recarrega a lista. */
  async function confirmarReset() {
    setResetando(true);
    try {
      await runService.resetar(paraResetar.id);
      setParaResetar(null);
      await carregar();
    } catch (e) {
      setErro(e.message);
      setParaResetar(null);
    } finally {
      setResetando(false);
    }
  }

  function aoSair() {
    sair();
    router.replace("/login");
  }

  if (!liberado) return <main className="centro"><p>Carregando…</p></main>;

  return (
    <main className="pagina">
      <header className="cabecalho">
        <h1 className="titulo-pixel">Suas runs</h1>
        <div>
          <span>{conta?.nome ?? conta?.userName}</span>{" "}
          <button className="botao" onClick={aoSair}>Sair</button>
        </div>
      </header>

      {erro && <p className="erro" role="alert">{erro}</p>}

      <button className="botao botao--primario" onClick={comecar}>Começar nova run</button>

      {carregando ? (
        <p>Carregando runs…</p>
      ) : runs.length === 0 ? (
        <p>Nenhuma run ainda. Comece uma para nomear seus personagens e inimigos.</p>
      ) : (
        <ul className="lista-runs">
          {runs.map((run) => {
            const ocupada = ocupadaId === run.id;
            return (
              <li key={run.id} className="lista-runs__item">
                <div>
                  <strong>Run #{run.id.slice(0, 8)}</strong>
                  <span className={`selo selo--${run.status}`}>{ROTULO_STATUS[run.status] ?? run.status}</span>
                  <small>Iniciada em {formatarData(run.iniciadaEm)}</small>
                </div>
                <div className="acoes">
                  <button
                    type="button"
                    className="botao botao--primario"
                    onClick={() => aoContinuar(run)}
                    disabled={ocupada}
                  >
                    {ocupada ? "Abrindo…" : "Continuar"}
                  </button>
                  {run.status === "ativa" && (
                    <button
                      type="button"
                      className="botao"
                      onClick={() => aoPausar(run)}
                      disabled={ocupada}
                    >
                      Pausar
                    </button>
                  )}
                  <button
                    type="button"
                    className="botao"
                    onClick={() => setParaResetar(run)}
                    disabled={ocupada}
                  >
                    Resetar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {paraResetar && (
        <ConfirmaModal
          titulo={`Resetar a run #${paraResetar.id.slice(0, 8)}?`}
          mensagem="Todos os nomes e imagens enviados nesta run serão apagados e voltam ao padrão."
          textoConfirmar="Resetar run"
          carregando={resetando}
          aoConfirmar={confirmarReset}
          aoCancelar={() => setParaResetar(null)}
        />
      )}
    </main>
  );
}
