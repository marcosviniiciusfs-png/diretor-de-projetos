import Link from "next/link";
import { ProfileSelect } from "./ProfileSelect";
import { ActivityFeed } from "./ActivityFeed";
import { ProfilesSettings } from "./ProfilesSettings";
import { listProfiles, type ProfileId } from "@/lib/profiles";

export function Sidebar({ activeProfileId }: { activeProfileId: ProfileId }) {
  const profiles = listProfiles();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[220px] flex-col border-r border-neutral-800 bg-neutral-950">
      <div className="border-b border-neutral-800 p-4">
        <Link href="/" className="text-sm font-semibold tracking-tight text-neutral-100">
          Diretor de Projetos
        </Link>
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[10px] uppercase tracking-wider text-neutral-500">
              Perfil
            </label>
            <ProfilesSettings />
          </div>
          {profiles.length === 0 ? (
            <p className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-1.5 text-[11px] text-amber-300">
              Nenhum perfil. Use a engrenagem para criar um.
            </p>
          ) : (
            <ProfileSelect profiles={profiles} activeId={activeProfileId} />
          )}
        </div>
      </div>
      <nav className="border-b border-neutral-800 px-2 py-3">
        <Link
          href="/"
          className="block rounded px-2 py-1.5 text-sm text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100"
        >
          Painel
        </Link>
        <Link
          href="/relatorios"
          className="block rounded px-2 py-1.5 text-sm text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100"
        >
          Relatórios
        </Link>
      </nav>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="px-4 pb-2 pt-3 text-[10px] uppercase tracking-wider text-neutral-500">
          Atividade ao vivo
        </div>
        <ActivityFeed activeProfileId={activeProfileId} />
      </div>
    </aside>
  );
}
