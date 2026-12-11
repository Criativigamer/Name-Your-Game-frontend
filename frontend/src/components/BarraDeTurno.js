/**
 * RFF007 — indica de quem é o turno. `aria-live` avisa leitores de tela quando muda.
 * - turno: "personagem" | "inimigo"
 * - resultado: "derrota" | null (fim da run)
 * - ocupado: uma ação está sendo animada
 */
export default function BarraDeTurno({ turno, resultado, ocupado }) {
  let texto = "Sua vez";
  let tom = "jogador";

  if (resultado === "derrota") {
    texto = "Fim da run";
    tom = "fim";
  } else if (turno === "inimigo") {
    texto = "Vez do inimigo";
    tom = "inimigo";
  } else if (ocupado) {
    texto = "Resolvendo ação…";
    tom = "inimigo";
  }

  return (
    <p className={`barra-turno barra-turno--${tom}`} role="status" aria-live="polite">
      {texto}
    </p>
  );
}
