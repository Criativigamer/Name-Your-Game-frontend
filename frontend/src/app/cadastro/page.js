"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import CampoTexto from "@/components/CampoTexto";

/** UCF001 — formulário de cadastro (nome, e-mail e senha). */
export default function Cadastro() {
  const { cadastrar } = useAuth();
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  /** Valida o mínimo no cliente e cria a conta. */
  async function enviar(evento) {
    evento.preventDefault();
    if (!nome.trim()) {
      setErro("Informe o nome.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    setEnviando(true);
    setErro(null);
    try {
      await cadastrar({ nome: nome.trim(), email: email.trim(), senha });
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
        <h1 className="titulo-pixel">Criar conta</h1>
        <CampoTexto rotulo="Nome" valor={nome} onChange={setNome} autoComplete="username" maxLength={40} required />
        <CampoTexto rotulo="E-mail" valor={email} onChange={setEmail} type="email" autoComplete="email" required />
        <CampoTexto rotulo="Senha" valor={senha} onChange={setSenha} type="password" autoComplete="new-password" required />
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao botao--primario" disabled={enviando}>{enviando ? "Criando…" : "Criar conta"}</button>
        <p>Já tem conta? <Link href="/login">Entrar</Link></p>
      </form>
    </main>
  );
}
