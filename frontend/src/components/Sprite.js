"use client";

import { useEffect, useState } from "react";
import { PLACEHOLDER, precarregar, urlImagem } from "@/utils/imagem";
import css from "./Sprite.module.css";

/**
 * Imagem de um personagem/inimigo com estado (RFF009).
 * - estado: "idle" | "act" | "down" (act/down caem para idle se não existirem — RNFF005)
 * - sobrepor: imagem de skill que substitui o sprite durante o ataque
 * - cor: cor do "espaço vazio" do protótipo (amarelo = personagem, laranja = inimigo)
 * Se o onClick for passado, o sprite vira um botão (ex.: editar o personagem).
 */
export default function Sprite({
  idle,
  act,
  down,
  estado = "idle",
  sobrepor,
  alt,
  cor = "amarelo",
  grande = false,
  onClick,
  rotuloBotao,
}) {
  const [falhou, setFalhou] = useState(null);

  // RNFF003 — carrega todos os estados antes de precisar deles
  useEffect(() => {
    precarregar([idle, act, down, sobrepor]);
  }, [idle, act, down, sobrepor]);

  let caminho = idle;
  if (estado === "act") caminho = act || idle;
  if (estado === "down") caminho = down || idle;
  if (sobrepor) caminho = sobrepor;

  const src = falhou === caminho ? PLACEHOLDER : urlImagem(caminho);
  const classes = [css.slot, css[cor], grande && css.grande, css[estado]].filter(Boolean).join(" ");

  const imagem = (
    // <img> comum: URLs blob/uploads dinâmicos e troca rápida de estados
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={css.imagem}
      src={src}
      alt={alt}
      draggable={false}
      onError={() => {
        if (src !== PLACEHOLDER) setFalhou(caminho);
      }}
    />
  );

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick} aria-label={rotuloBotao ?? alt}>
        {imagem}
      </button>
    );
  }
  return <div className={classes}>{imagem}</div>;
}
