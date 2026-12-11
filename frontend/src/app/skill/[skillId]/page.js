"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useProtegido } from "@/context/AuthContext";
import * as skillService from "@/services/skill.service";
import SkillPainel from "@/components/SkillPainel";

/** UCF006 — página avulsa da skill: nome e imagem editáveis, efeito só leitura. */
export default function PaginaSkill() {
  const { skillId } = useParams();
  const { liberado } = useProtegido();
  const [skill, setSkill] = useState(null);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!liberado) return;
    skillService.obter(skillId).then(setSkill).catch((e) => setErro(e.message));
  }, [skillId, liberado]);

  return (
    <main className="centro">
      <div className="cartao cartao--skill">
        {erro && <p className="erro" role="alert">{erro}</p>}
        {!skill && !erro && <p>Carregando…</p>}
        {skill && <SkillPainel skill={skill} aoSalvar={setSkill} />}
        <Link className="botao" href="/runs">Voltar às runs</Link>
      </div>
    </main>
  );
}
