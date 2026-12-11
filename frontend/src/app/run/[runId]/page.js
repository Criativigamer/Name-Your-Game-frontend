"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import { useBatalha } from "@/hooks/useBatalha";
import Sprite from "@/components/Sprite";
import BarraStatus from "@/components/BarraStatus";
import SkillBotao from "@/components/SkillBotao";
import BarraDeTurno from "@/components/BarraDeTurno";
import Modal from "@/components/Modal";
import SkillPainel from "@/components/SkillPainel";
import PersonagemPainel from "@/components/PersonagemPainel";
import { urlImagem } from "@/utils/imagem";
import css from "./batalha.module.css";

/**
 * UCF005 — Batalha (protótipo battle.pdf e Name_Your_Game.pdf).
 * Esquerda: três personagens em zigue-zague (HP, sprite, MP e 3 skills cada).
 * Direita: imagem do inimigo, skills do inimigo e a imagem do ataque em execução.
 * Clicar numa skill abre o painel central (skill.pdf) para editar ou usar.
 */
export default function Batalha() {
  const { runId } = useParams();
  const { liberado } = useProtegido();
  const b = useBatalha(runId);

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

  /** Estado do sprite de um personagem: act durante a ação dele, down com HP 0. */
  const estadoDoPersonagem = (p) => {
    if (p.hp <= 0) return "down";
    return animacao?.lado === "personagem" && animacao.atorId === p.id ? "act" : "idle";
  };

  return (
    <main className={css.cena}>
      <div className={css.topo}>
        <Link className="botao" href="/runs">← Runs</Link>
        <BarraDeTurno turno={b.turno} resultado={b.resultado} ocupado={b.ocupado} />
      </div>
      {b.erro && <p className="erro" role="alert">{b.erro}</p>}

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
            <Sprite
              idle={inimigo.img_idle}
              act={inimigo.img_act}
              estado={inimigoAgindo ? "act" : "idle"}
              alt={inimigo.nome || "Inimigo sem nome"}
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
            <Link className="botao botao--primario" href={`/inimigo/novo?runId=${run.id}`}>Criar inimigo</Link>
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
    </main>
  );
}
