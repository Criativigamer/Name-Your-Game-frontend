"use client";

import Modal from "./Modal";

/** RFF008 — pede confirmação antes de uma ação destrutiva (ex.: resetar a run). */
export default function ConfirmaModal({
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  carregando = false,
  aoConfirmar,
  aoCancelar,
}) {
  return (
    <Modal titulo={titulo} onFechar={aoCancelar} largura={400}>
      <h2 className="modal-titulo">{titulo}</h2>
      <p>{mensagem}</p>
      <div className="acoes">
        <button type="button" className="botao" onClick={aoCancelar} disabled={carregando}>
          {textoCancelar}
        </button>
        <button type="button" className="botao botao--perigo" onClick={aoConfirmar} disabled={carregando}>
          {carregando ? "Aguarde…" : textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}
