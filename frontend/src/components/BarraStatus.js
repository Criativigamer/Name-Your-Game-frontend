import css from "./BarraStatus.module.css";

/**
 * Mostra um valor no formato `atual/máximo` (RFF010) com uma barra fina.
 * tipo: "hp" (verde) ou "mp" (azul). O backend não envia o máximo,
 * então o padrão é 100.
 */
export default function BarraStatus({ tipo = "hp", atual = 0, max = 100 }) {
  const valor = Math.max(0, Math.min(atual, max));
  const porcentagem = max > 0 ? (valor / max) * 100 : 0;
  const nome = tipo === "mp" ? "MP" : "HP";

  return (
    <div className={`${css.barra} ${css[tipo]}`} role="meter" aria-label={nome} aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor}>
      <span className={css.texto}>
        {tipo === "mp" && <span className={css.rotulo}>MP </span>}
        {valor}/{max}
      </span>
      <span className={css.trilho}>
        <span className={css.preenchido} style={{ width: `${porcentagem}%` }} />
      </span>
    </div>
  );
}
