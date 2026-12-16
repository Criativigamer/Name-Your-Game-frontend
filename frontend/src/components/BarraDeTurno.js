/**
 * RFF007 — indica de quem é o turno, a onda atual e o fim da run.
 * - turno: "personagem" | "inimigo"
 * - resultado: "vitoria" | "derrota" | null
 * - ocupado: uma ação está sendo animada
 */
export default function BarraDeTurno({ turno, resultado, ocupado, ondaAtual, totalOndas }) {
  let texto = "Sua vez";
  let tom = "jogador";

  if (resultado === "vitoria") {
    texto = "Vitória! Run concluída";
    tom = "vitoria";
  } else if (resultado === "derrota") {
    texto = "Fim da run — Derrota";
    tom = "fim";
  } else if (turno === "inimigo") {
    texto = "Vez do inimigo";
    tom = "inimigo";
  } else if (ocupado) {
    texto = "Resolvendo ação…";
    tom = "inimigo";
  }

  const sufixoOnda = !resultado && totalOndas > 0 ? ` · Onda ${ondaAtual}/${totalOndas}` : "";

  return (
    <p className={`barra-turno barra-turno--${tom}`} role="status" aria-live="polite">
      {texto}
      {sufixoOnda}
    </p>
  );
}
