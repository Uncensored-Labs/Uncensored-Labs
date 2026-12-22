import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
export function Footer() {
  return (
    <footer className="ul-footer mt-16 border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
            Uncensored AI chat. Explore models, compare costs and keep conversations in your browser.
          </p>
        </div>
        <div>
          <p className="mb-4 text-sm">Explore</p>
          <div className="grid gap-3 text-sm text-[var(--muted)]">
            <Link href="/chat">Chat</Link><Link href="/models">Models</Link>
            <Link href="/compare">Compare</Link>
            <Link href="/studio">Studio</Link>
            <Link href="/playground">Playground</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-sm">Workspace</p>
          <div className="grid gap-3 text-sm text-[var(--muted)]"><Link href="/chat">New conversation</Link><Link href="/#chat">Chat history</Link><Link href="/markets">ZEC / XMR markets</Link></div>
        </div>
        <div><p className="mb-4 text-sm">Native privacy wallets</p>
          <div className="grid gap-3 text-sm text-[var(--muted)]">
            {[
              ["Cake Wallet", "https://cakewallet.com", "cake.ico"],
              ["Zashi / Zodl", "https://zashi.app", "zashi.png"],
            ].map(([n, u, i]) => (
              <a
                className="flex items-center gap-3"
                key={n}
                href={u}
                target="_blank"
                rel="noreferrer"
              >
                <img src={`/brands/${i}`} width={24} height={24} alt="" />
                {n} ↗
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="shell flex flex-wrap justify-between gap-3 border-t border-[var(--line)] py-5 text-xs text-[var(--faint)]">
        <span>© {new Date().getFullYear()} Uncensored Labs</span>
        <span>Uncensored AI</span>
      </div>
    </footer>
  );
}
