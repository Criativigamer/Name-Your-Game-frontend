import { useId } from "react";

/**
 * Input de texto padronizado com rótulo associado (acessível).
 * `onChange` recebe direto o texto digitado, não o evento.
 * variante "linha" = rótulo ao lado do campo (tela Novo Inimigo).
 */
export default function CampoTexto({ rotulo, valor, onChange, variante = "coluna", ocultarRotulo = false, ...resto }) {
  const id = useId();
  return (
    <div className={`campo campo--${variante}`}>
      <label htmlFor={id} className={ocultarRotulo ? "visualmente-oculto" : undefined}>
        {rotulo}
      </label>
      <input id={id} type="text" value={valor} onChange={(e) => onChange(e.target.value)} {...resto} />
    </div>
  );
}
