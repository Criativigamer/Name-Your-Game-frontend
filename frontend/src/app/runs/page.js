"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import * as runService from "@/services/run.service";
import ConfirmaModal from "@/components/ConfirmaModal";

const ROTULO_STATUS = { ativa: "Ativa", pausada: "Pausada", resetada: "Resetada" };

/** Formata a data de início da run (ex.: 10/12/2026). */
function formatarData(valor) {
  if (!valor) return "—";
  return new Date(valor).toLocaleDateString("pt-BR");
}

/** UCF004 — lista as runs da conta: começar, continuar e resetar (RFF008). */
export default function Runs() {
  const { conta, sair, liberado } = useProtegido();
  const router = useRouter();
  const [runs, setRuns] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [paraResetar, setParaResetar] = useState(null);
  const [resetando, setResetando] = useState(false);

  /** Busca as runs da conta. */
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
    if (liberado) carregar();
  }, [liberado, carregar]);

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

  /** Sai da conta e volta ao login. */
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
          <span>{conta?.nome}</span>{" "}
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
          {runs.map((run) => (
            <li key={run.id} className="lista-runs__item">
              <div>
                <strong>Run #{run.id}</strong>
                <span className={`selo selo--${run.status}`}>{ROTULO_STATUS[run.status] ?? run.status}</span>
                <small>Iniciada em {formatarData(run.iniciadaEm)}</small>
              </div>
              <div className="acoes">
                <Link className="botao botao--primario" href={`/run/${run.id}`}>Continuar</Link>
                <button className="botao" onClick={() => setParaResetar(run)}>Resetar</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {paraResetar && (
        <ConfirmaModal
          titulo={`Resetar a run #${paraResetar.id}?`}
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
