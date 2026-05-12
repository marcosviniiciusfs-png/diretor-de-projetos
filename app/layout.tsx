import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/app/components/Sidebar";
import { getActiveProfile } from "@/lib/profiles";

export const metadata: Metadata = {
  title: "Diretor de Projetos — Meta Ads",
  description: "Painel central de contas e campanhas Meta Ads",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const active = await getActiveProfile();
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        <div className="flex min-h-screen">
          <Sidebar activeProfileId={active.id} />
          <main className="ml-[220px] flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
