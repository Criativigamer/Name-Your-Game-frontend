"use client";

import { useCallback, useEffect, useState } from "react";
import { validarImagem } from "@/utils/imagem";

/**
 * Gerencia a escolha de UM arquivo de imagem: valida (RNFF004),
 * cria a pré-visualização e libera a memória do blob ao trocar/desmontar.
 */
export function useUpload() {
  const [arquivo, setArquivo] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [erro, setErro] = useState(null);

  // Revoga a URL do blob anterior sempre que ela muda ou o componente sai da tela
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  /** Valida e guarda o arquivo. Retorna o File aceito ou null. */
  const selecionar = useCallback((novo) => {
    if (!novo) return null;
    const { ok, erro: msg } = validarImagem(novo);
    if (!ok) {
      setErro(msg);
      return null;
    }
    setErro(null);
    setArquivo(novo);
    setPreviewUrl(URL.createObjectURL(novo));
    return novo;
  }, []);

  /** Descarta o arquivo escolhido (volta a mostrar a imagem já enviada). */
  const limpar = useCallback(() => {
    setArquivo(null);
    setPreviewUrl(null);
    setErro(null);
  }, []);

  return { arquivo, previewUrl, erro, selecionar, limpar };
}
