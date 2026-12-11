"use client";

import { useEffect, useRef } from "react";

/**
 * Janela sobre a tela (base de ConfirmaModal, SkillPainel e PersonagemPainel).
 * Fecha com Esc ou clicando no fundo; devolve o foco ao painel ao abrir.
 */
export default function Modal({ titulo, onFechar, children, largura = 480 }) {
  const painel = useRef(null);

  useEffect(() => {
    painel.current?.focus();
    function aoTeclar(e) {
      if (e.key === "Escape") onFechar?.();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [onFechar]);

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar?.()}>
      <div
        ref={painel}
        className="modal-painel"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        style={{ maxWidth: largura }}
      >
        {children}
      </div>
    </div>
  );
}
