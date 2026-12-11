"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import CampoTexto from "@/components/CampoTexto";

/** UCF002 — formulário de login. */
export default function Login() {
  const { entrar } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  /** Envia as credenciais e vai para o menu de runs. */
  async function enviar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      await entrar({ email: email.trim(), senha });
      router.replace("/runs");
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="centro">
      <form className="cartao" onSubmit={enviar}>
        <h1 className="titulo-pixel">Name Your Game</h1>
        <CampoTexto rotulo="E-mail" valor={email} onChange={setEmail} type="email" autoComplete="email" required />
        <CampoTexto rotulo="Senha" valor={senha} onChange={setSenha} type="password" autoComplete="current-password" required />
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao botao--primario" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
        <p>Ainda não tem conta? <Link href="/cadastro">Criar conta</Link></p>
      </form>
    </main>
  );
}
