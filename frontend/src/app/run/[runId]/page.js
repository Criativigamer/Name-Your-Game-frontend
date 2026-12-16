"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import { useBatalha } from "@/hooks/useBatalha";
import * as runService from "@/services/run.service";
import Sprite from "@/components/Sprite";
import BarraStatus from "@/components/BarraStatus";
import SkillBotao from "@/components/SkillBotao";
import BarraDeTurno from "@/components/BarraDeTurno";
import Modal from "@/components/Modal";
import ConfirmaModal from "@/components/ConfirmaModal";
import SkillPainel from "@/components/SkillPainel";
import PersonagemPainel from "@/components/PersonagemPainel";
import InimigoPainel from "@/components/InimigoPainel";
import { urlImagem } from "@/utils/imagem";
import css from "./batalha.module.css";

/**
 * UCF005 — Batalha (protótipo battle.pdf e Name_Your_Game.pdf).
 * Esquerda: três personagens em zigue-zague (HP, sprite, MP e 3 skills cada).
 * Direita: HP do inimigo, sprite clicável do inimigo, skills do inimigo e imagem do ataque.
 */
export default function Batalha() {
  const { runId } = useParams();
  const router = useRouter();
  const { liberado } = useProtegido();
  const b = useBatalha(runId, { habilitado: liberado });

  const [acaoErro, setAcaoErro] = useState(null);
  const [pausando, setPausando] = useState(false);
  const [confirmarReset, setConfirmarReset] = useState(false);
  const [resetando, setResetando] = useState(false);

  if (!liberado || (b.carregando && !b.run)) {
    return <main className="centro"><p>Carregando batalha…</p></main>;
  }
  if (!b.run) {
    return (
      <main className="centro">
        <div className="cartao">
          <p className="erro" role="alert">{b.erro ?? "Run não encontrada."}</p>
          <button className="botao" onClick={b.carregar}>Tentar de novo</button>
          <Link className="botao" href="/runs">Voltar às runs</Link>
        </div>
      </main>
    );
  }

  const { run, inimigo, animacao } = b;
  const inimigoAgindo = animacao?.lado === "inimigo";

  const estadoDoPersonagem = (p) => {
    if (p.hp <= 0) return "down";
    return animacao?.lado === "personagem" && animacao.atorId === p.id ? "act" : "idle";
  };

  async function aoPausar() {
    setPausando(true);
    setAcaoErro(null);
    try {
      await runService.pausar(run.id);
      router.push("/runs");
    } catch (e) {
      setAcaoErro(e.message);
    } finally {
      setPausando(false);
    }
  }

  async function aoResetar() {
    setResetando(true);
    setAcaoErro(null);
    try {
      await runService.resetar(run.id);
      const reativada = await runService.continuar(run.id);
      b.definirRun(reativada);
      setConfirmarReset(false);
    } catch (e) {
      setAcaoErro(e.message);
      setConfirmarReset(false);
    } finally {
      setResetando(false);
    }
  }

  async function aoReativar() {
    setAcaoErro(null);
    try {
      const reativada = await runService.continuar(run.id);
      b.definirRun(reativada);
    } catch (e) {
      setAcaoErro(e.message);
    }
  }

  return (
    <main className={css.cena}>
      <div className={css.topo}>
        <div className="acoes">
          <Link className="botao" href="/runs">← Runs</Link>
          {run.status === "ativa" && !b.resultado && (
            <button type="button" className="botao" onClick={aoPausar} disabled={pausando || b.ocupado}>
              {pausando ? "Pausando…" : "Pausar"}
            </button>
          )}
          <Link className="botao" href={`/inimigo/novo?runId=${run.id}`}>
            Modelos de inimigo
          </Link>
        </div>
        <BarraDeTurno
          turno={b.turno}
          resultado={b.resultado}
          ocupado={b.ocupado}
          ondaAtual={run.ondaAtual}
          totalOndas={run.totalOndas}
        />
      </div>

      {(b.erro || acaoErro) && <p className="erro" role="alert">{b.erro ?? acaoErro}</p>}

      {run.status !== "ativa" && !b.resultado && (
        <div className="banner-fim" role="status">
          <p>Esta run está <strong>{run.status}</strong>. Reative-a para continuar jogando.</p>
          <div className="acoes">
            <button type="button" className="botao botao--primario" onClick={aoReativar}>
              Retomar run
            </button>
          </div>
        </div>
      )}

      {b.resultado && (
        <div className={`banner-fim banner-fim--${b.resultado}`} role="status">
          <p>
            {b.resultado === "vitoria"
              ? "Parabéns! Você derrotou todas as ondas desta run."
              : "Todos os seus personagens foram derrotados."}
          </p>
          <div className="acoes">
            <button type="button" className="botao botao--perigo" onClick={() => setConfirmarReset(true)}>
              Resetar run
            </button>
            <Link className="botao" href="/runs">Voltar às runs</Link>
          </div>
        </div>
      )}

      {/* ----- lado do jogador ----- */}
      <section className={css.grupo} aria-label="Seus personagens">
        {run.personagens.map((p) => {
          const agindo = animacao?.lado === "personagem" && animacao.atorId === p.id;
          return (
            <article key={p.id} className={css.personagem}>
              <BarraStatus tipo="hp" atual={p.hp} max={p.hpMax ?? 100} />
              <Sprite
                idle={p.img_idle}
                act={p.img_act}
                down={p.img_down}
                estado={estadoDoPersonagem(p)}
                sobrepor={agindo ? animacao.skillImg : null}
                alt={p.nome || "Personagem sem nome"}
                rotuloBotao={`Editar ${p.nome || "personagem"}`}
                onClick={() => b.abrirPersonagem(p)}
              />
              <BarraStatus tipo="mp" atual={p.mp} max={p.mpMax ?? 100} />
              <ul className={css.skills}>
                {p.skills?.map((skill, i) => (
                  <li key={skill.id}>
                    <SkillBotao
                      nome={skill.nome}
                      img={skill.img}
                      deslocamento={i}
                      indisponivel={!b.podeUsar(p, skill).ok}
                      desabilitado={b.ocupado}
                      onClick={() => b.abrirSkill(skill, p, "personagem")}
                    />
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>

      {/* ----- lado do inimigo ----- */}
      <section className={css.inimigo} aria-label="Inimigo">
        {inimigo ? (
          <>
            <BarraStatus tipo="hp" atual={inimigo.hp ?? 0} max={inimigo.hpMax ?? 50} />
            <Sprite
              idle={inimigo.img_idle}
              act={inimigo.img_act}
              estado={inimigoAgindo ? "act" : inimigo.hp <= 0 ? "down" : "idle"}
              alt={inimigo.nome || "Inimigo sem nome"}
              rotuloBotao={`Editar ${inimigo.nome || "inimigo"}`}
              onClick={() => b.abrirInimigo(inimigo)}
              cor="laranja"
              grande
            />
            <ul className={css.skillsInimigo}>
              {inimigo.skills?.map((skill) => (
                <li key={skill.id}>
                  <SkillBotao
                    nome={skill.nome}
                    img={skill.img}
                    variante="inimigo"
                    desabilitado={b.ocupado}
                    onClick={() => b.abrirSkill(skill, inimigo, "inimigo")}
                  />
                </li>
              ))}
            </ul>
            <div className={css.ataque} aria-live="polite">
              {animacao?.skillImg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={animacao.skillImg} className={css.ataqueImagem} src={urlImagem(animacao.skillImg)} alt="Ataque em execução" />
              )}
            </div>
          </>
        ) : (
          <div className="cartao">
            <p>Esta run ainda não tem inimigo.</p>
            <Link className="botao botao--primario" href={`/inimigo/novo?runId=${run.id}`}>Personalizar inimigo</Link>
          </div>
        )}
      </section>

      {/* ----- painéis ----- */}
      {b.skillAberta && (
        <Modal titulo="Skill" onFechar={b.fecharSkill} largura={460}>
          <SkillPainel
            key={b.skillAberta.skill.id}
            skill={b.skillAberta.skill}
            aoSalvar={b.aoSalvarSkill}
            aoFechar={b.fecharSkill}
            {...(b.skillAberta.lado === "personagem"
              ? {
                  aoUsar: () => b.usarSkill(b.skillAberta.dono, b.skillAberta.skill),
                  podeUsar: b.podeUsar(b.skillAberta.dono, b.skillAberta.skill).ok,
                  motivoBloqueio: b.podeUsar(b.skillAberta.dono, b.skillAberta.skill).motivo,
                }
              : {})}
          />
        </Modal>
      )}
      {b.personagemAberto && (
        <Modal titulo="Personagem" onFechar={b.fecharPersonagem} largura={460}>
          <PersonagemPainel personagem={b.personagemAberto} aoSalvar={b.aoSalvarPersonagem} aoFechar={b.fecharPersonagem} />
        </Modal>
      )}
      {b.inimigoAberto && (
        <Modal titulo="Inimigo" onFechar={b.fecharInimigo} largura={460}>
          <InimigoPainel
            inimigo={b.inimigoAberto}
            runId={run.id}
            aoSalvar={b.aoSalvarInimigo}
            aoFechar={b.fecharInimigo}
          />
        </Modal>
      )}
      {confirmarReset && (
        <ConfirmaModal
          titulo="Resetar esta run?"
          mensagem="Todos os nomes e imagens enviados nesta run serão apagados e o combate volta à onda 1 com HP/MP cheios."
          textoConfirmar="Resetar run"
          carregando={resetando}
          aoConfirmar={aoResetar}
          aoCancelar={() => setConfirmarReset(false)}
        />
      )}
    </main>
  );
}
