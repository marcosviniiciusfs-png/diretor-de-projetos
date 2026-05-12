import type { ReactNode } from "react";

type Side = "top" | "bottom";

export function Tooltip({
  children,
  content,
  side = "bottom",
  width = "w-64",
}: {
  children: ReactNode;
  content: ReactNode;
  side?: Side;
  width?: string;
}) {
  const sideClass =
    side === "top" ? "bottom-full mb-2" : "top-full mt-2";
  return (
    <span className="group relative inline-flex cursor-help items-center gap-1">
      {children}
      <span
        aria-hidden
        className="inline-flex size-3.5 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900 text-[8px] font-medium text-neutral-500 group-hover:border-neutral-500 group-hover:text-neutral-300"
      >
        i
      </span>
      <span
        role="tooltip"
        className={`pointer-events-none invisible absolute left-1/2 z-50 ${width} -translate-x-1/2 ${sideClass} whitespace-normal rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-left text-[11px] leading-relaxed font-normal normal-case tracking-normal text-neutral-200 opacity-0 shadow-xl transition-opacity duration-150 group-hover:visible group-hover:opacity-100`}
      >
        {content}
      </span>
    </span>
  );
}
