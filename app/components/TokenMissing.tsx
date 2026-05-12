import type { Profile } from "@/lib/profiles";

export function TokenMissing({ profile }: { profile: Profile }) {
  const upper = profile.id.toUpperCase();
  return (
    <div className="mx-auto max-w-2xl px-8 py-16">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-6">
        <div className="text-xs uppercase tracking-wider text-amber-300">
          Token não configurado
        </div>
        <h1 className="mt-2 text-xl font-semibold text-neutral-100">
          Perfil &quot;{profile.name}&quot; sem token
        </h1>
        <p className="mt-3 text-sm text-neutral-300">
          Adicione em <code className="rounded bg-neutral-900 px-1.5 py-0.5">.env.local</code> uma
          das opções abaixo:
        </p>

        <div className="mt-3 space-y-3">
          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider text-neutral-500">
              Token específico deste perfil
            </div>
            <pre className="overflow-x-auto rounded border border-neutral-800 bg-neutral-950 p-3 text-xs text-neutral-200">
              {`META_TOKEN_${upper}=EAA...
META_APP_ID_${upper}=1234        # opcional
META_APP_SECRET_${upper}=abcd... # opcional`}
            </pre>
          </div>

          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider text-neutral-500">
              Ou token compartilhado por todos os perfis
            </div>
            <pre className="overflow-x-auto rounded border border-neutral-800 bg-neutral-950 p-3 text-xs text-neutral-200">
              {`META_TOKEN_UNIVERSAL=EAA...`}
            </pre>
          </div>
        </div>

        <p className="mt-3 text-xs text-neutral-500">
          Depois reinicie <code className="rounded bg-neutral-900 px-1 py-0.5">npm run dev</code>{" "}
          para o Next.js recarregar as variáveis.
        </p>
      </div>
    </div>
  );
}
