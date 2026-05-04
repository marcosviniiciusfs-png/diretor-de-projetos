import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diretor de Projetos — Meta Ads",
  description: "Painel central de contas e campanhas Meta Ads",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
