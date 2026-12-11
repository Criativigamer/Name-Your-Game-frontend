import { Bricolage_Grotesque, Silkscreen } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { RunProvider } from "@/context/RunContext";
import "./globals.css";

const corpo = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-corpo", display: "swap" });
const pixel = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-pixel", display: "swap" });

export const metadata = {
  title: "Name Your Game",
  description: "RPG de turnos em que você dá nome e imagem a quase tudo.",
};

/** Estrutura base: fontes e os providers de conta e run (RFF006). */
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${corpo.variable} ${pixel.variable}`}>
      <body>
        <AuthProvider>
          <RunProvider>{children}</RunProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
