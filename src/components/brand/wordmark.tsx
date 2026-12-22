import Link from "next/link";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Uncensored Labs home"
      className="group inline-flex items-center gap-2.5"
    >
      <img src="/brand/unredacted.svg" alt="" width={36} height={36} className="size-9 shrink-0" />
      <span className="whitespace-nowrap text-[1.18rem] max-sm:text-[1rem] font-semibold leading-none tracking-[-0.065em]">
        Uncensored <span className="font-normal text-[var(--accent)]">Labs</span>
      </span>
      {compact ? null : <span className="sr-only">, open model chat</span>}
    </Link>
  );
}

