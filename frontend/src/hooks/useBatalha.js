"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRun } from "@/context/RunContext";
import * as runService from "@/services/run.service";
import { precarregar } from "@/utils/imagem";

export const DURACAO_ACAO_MS = 900;
const PAUSA_ENTRE_ACOES_MS = 200;

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- funções puras sobre o estado da run ---------- */

/** O backend pode devolver `inimigo` ou uma lista `inimigos`; usa o primeiro. */
export function obterInimigo(run) {
  return run?.inimigo ?? run?.inimigos?.[0] ?? null;
}

/** De quem é o turno: usa `run.turno`, ou deduz de `turnoAtual` (par = jogador). */
export function turnoDe(run) {
  if (!run) return null;
  if (run.turno) return run.turno;
  return (run.turnoAtual ?? 0) % 2 === 0 ? "personagem" : "inimigo";
}

/** Fim da run: prioriza `run.resultado` vindo do backend ("vitoria" | "derrota" | null). */
export function resultadoDaRun(run) {
  if (!run) return null;
  if (run.resultado === "vitoria" || run.resultado === "derrota") return run.resultado;
  const personagens = run.personagens ?? [];
  if (personagens.length > 0 && personagens.every((p) => p.hp <= 0)) return "derrota";
  return null;
}

/** Procura uma skill por id em todos os personagens e no inimigo. */
export function acharSkill(run, skillId) {
  const todos = [...(run?.personagens ?? []), obterInimigo(run)].filter(Boolean);
  for (const dono of todos) {
    const skill = dono.skills?.find((s) => s.id === skillId);
    if (skill) return skill;
  }
  return null;
}

/** Devolve uma cópia da run com a skill atualizada (após editar nome/imagem). */
export function mesclarSkill(run, skillNova) {
  const trocar = (dono) =>
    dono && {
      ...dono,
      skills: dono.skills?.map((s) => (s.id === skillNova.id ? { ...s, ...skillNova } : s)),
    };
  const inimigo = obterInimigo(run);
  return {
    ...run,
    personagens: run.personagens?.map(trocar),
    ...(run.inimigo ? { inimigo: trocar(run.inimigo) } : {}),
    ...(!run.inimigo && inimigo ? { inimigos: run.inimigos.map(trocar) } : {}),
  };
}

/** Devolve uma cópia da run com o personagem atualizado. */
export function mesclarPersonagem(run, personagemNovo) {
  return {
    ...run,
    personagens: run.personagens?.map((p) =>
      p.id === personagemNovo.id ? { ...p, ...personagemNovo, skills: p.skills } : p
    ),
  };
}

/** Devolve uma cópia da run com o inimigo atualizado. */
export function mesclarInimigo(run, inimigoNovo) {
  if (!run.inimigo || run.inimigo.id !== inimigoNovo.id) return run;
  return {
    ...run,
    inimigo: { ...run.inimigo, ...inimigoNovo, skills: run.inimigo.skills },
  };
}

/** RFF007 — decide se a skill pode ser usada agora e, se não, por quê. */
export function podeUsarSkill({ run, personagem, skill, ocupado }) {
  if (run?.status && run.status !== "ativa") return { ok: false, motivo: "Esta run não está ativa." };
  if (resultadoDaRun(run)) return { ok: false, motivo: "A run terminou." };
  if (ocupado) return { ok: false, motivo: "Aguarde a ação terminar." };
  if (turnoDe(run) !== "personagem") return { ok: false, motivo: "Não é a sua vez." };
  if (personagem.hp <= 0) return { ok: false, motivo: "Este personagem está derrotado." };
  if ((skill.cost ?? 0) > personagem.mp) return { ok: false, motivo: "MP insuficiente." };
  return { ok: true, motivo: null };
}

/* ---------- hook principal da tela de batalha ---------- */

/**
 * Orquestra a batalha: aguarda autenticação (`habilitado`), carrega a run,
 * controla modais de edição e anima as ações devolvidas pelo backend.
 */
export function useBatalha(runId, { habilitado = true } = {}) {
  const { run, definirRun } = useRun();
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [animacao, setAnimacao] = useState(null); // { lado, atorId, skillImg }
  const [skillAberta, setSkillAberta] = useState(null); // { skill, dono, lado }
  const [personagemAberto, setPersonagemAberto] = useState(null);
  const [inimigoAberto, setInimigoAberto] = useState(null);

  const ativo = useRef(true);
  useEffect(() => {
    ativo.current = true;
    return () => {
      ativo.current = false;
    };
  }, []);

  const runAtual = run && String(run.id) === String(runId) ? run : null;

  /** Busca o estado da run no backend. */
  const carregar = useCallback(async () => {
    if (!runId) return;
    setCarregando(true);
    setErro(null);
    try {
      const dados = await runService.obter(runId);
      if (ativo.current) definirRun(dados);
    } catch (e) {
      if (ativo.current) setErro(e.message);
    } finally {
      if (ativo.current) setCarregando(false);
    }
  }, [runId, definirRun]);

  // Só carrega depois que AuthProvider restaurou o token (evita 401 no F5)
  useEffect(() => {
    if (!habilitado || !runId) return;
    let cancelado = false;
    runService
      .obter(runId)
      .then((dados) => {
        if (!cancelado && ativo.current) {
          definirRun(dados);
          setErro(null);
        }
      })
      .catch((e) => {
        if (!cancelado && ativo.current) setErro(e.message);
      })
      .finally(() => {
        if (!cancelado && ativo.current) setCarregando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [habilitado, runId, definirRun]);

  // RNFF003 — pré-carrega todas as imagens da run
  useEffect(() => {
    if (!runAtual) return;
    const donos = [...(runAtual.personagens ?? []), obterInimigo(runAtual)].filter(Boolean);
    precarregar(
      donos.flatMap((d) => [d.img_idle, d.img_act, d.img_down, ...(d.skills ?? []).map((s) => s.img)])
    );
  }, [runAtual]);

  const abrirSkill = useCallback((skill, dono, lado) => setSkillAberta({ skill, dono, lado }), []);
  const fecharSkill = useCallback(() => setSkillAberta(null), []);
  const abrirPersonagem = useCallback((personagem) => setPersonagemAberto(personagem), []);
  const fecharPersonagem = useCallback(() => setPersonagemAberto(null), []);
  const abrirInimigo = useCallback((inimigo) => setInimigoAberto(inimigo), []);
  const fecharInimigo = useCallback(() => setInimigoAberto(null), []);

  const aoSalvarSkill = useCallback(
    (skillNova) => {
      definirRun((atual) => (atual ? mesclarSkill(atual, skillNova) : atual));
      setSkillAberta((s) => s && { ...s, skill: { ...s.skill, ...skillNova } });
    },
    [definirRun]
  );

  const aoSalvarPersonagem = useCallback(
    (personagemNovo) => {
      definirRun((atual) => (atual ? mesclarPersonagem(atual, personagemNovo) : atual));
      setPersonagemAberto(null);
    },
    [definirRun]
  );

  const aoSalvarInimigo = useCallback(
    (inimigoNovo) => {
      definirRun((atual) => (atual ? mesclarInimigo(atual, inimigoNovo) : atual));
      setInimigoAberto(null);
    },
    [definirRun]
  );

  /**
   * RFF005 / RFF009 — envia a skill escolhida e toca cada evento devolvido
   * (jogador e depois a IA do inimigo), um de cada vez; só então mostra o novo estado.
   */
  const usarSkill = useCallback(
    async (personagem, skill) => {
      if (!runAtual || !podeUsarSkill({ run: runAtual, personagem, skill, ocupado }).ok) return;

      setSkillAberta(null);
      setOcupado(true);
      setErro(null);
      try {
        const resposta = await runService.jogarTurno(runId, {
          personagemId: personagem.id,
          skillId: skill.id,
        });
        const novaRun = resposta.run ?? resposta;
        const eventos = resposta.eventos ?? [
          { lado: "personagem", atorId: personagem.id, skillId: skill.id },
        ];

        for (const evento of eventos) {
          if (!ativo.current) return;
          const skillDoEvento = acharSkill(novaRun, evento.skillId) ?? acharSkill(runAtual, evento.skillId);
          setAnimacao({
            lado: evento.lado,
            atorId: evento.atorId,
            skillImg: skillDoEvento?.img ?? null,
          });
          await esperar(DURACAO_ACAO_MS);
          if (!ativo.current) return;
          setAnimacao(null);
          await esperar(PAUSA_ENTRE_ACOES_MS);
        }
        if (ativo.current) definirRun(novaRun);
      } catch (e) {
        if (ativo.current) setErro(e.message);
      } finally {
        if (ativo.current) {
          setAnimacao(null);
          setOcupado(false);
        }
      }
    },
    [runAtual, runId, ocupado, definirRun]
  );

  return {
    run: runAtual,
    inimigo: obterInimigo(runAtual),
    turno: turnoDe(runAtual),
    resultado: resultadoDaRun(runAtual),
    carregando,
    erro,
    ocupado,
    animacao,
    skillAberta,
    personagemAberto,
    inimigoAberto,
    carregar,
    definirRun,
    abrirSkill,
    fecharSkill,
    abrirPersonagem,
    fecharPersonagem,
    abrirInimigo,
    fecharInimigo,
    aoSalvarSkill,
    aoSalvarPersonagem,
    aoSalvarInimigo,
    usarSkill,
    podeUsar: (personagem, skill) => podeUsarSkill({ run: runAtual, personagem, skill, ocupado }),
  };
}
