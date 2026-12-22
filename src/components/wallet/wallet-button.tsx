"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Wallet, X, SignOut, ArrowUpRight } from "@phosphor-icons/react";
import { useSolana } from "./solana-provider";
const wallets = [
  { name: "Phantom", icon: "/brands/phantom.svg", url: "https://phantom.com" },
  {
    name: "Solflare",
    icon: "/brands/solflare.png",
    url: "https://solflare.com",
  },
  {
    name: "Backpack",
    icon: "/brands/backpack.ico",
    url: "https://backpack.app",
  },
  {
    name: "Trust Wallet",
    icon: "/brands/trust.ico",
    url: "https://trustwallet.com",
  },
];
export function WalletButton() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const wallet = useSolana();
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("snarkapi:open-wallet", show);
    return () => window.removeEventListener("snarkapi:open-wallet", show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") {
        const items = panel.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),a[href]",
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === panel.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
      trigger.current?.focus();
    };
  }, [open]);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        className="button-secondary h-10 min-h-10 px-3 text-sm"
        aria-label="Connect Solana wallet"
        aria-expanded={open}
      >
        <Wallet size={17} />
        <span className="max-sm:hidden">
          {wallet.address
            ? `${wallet.address.slice(0, 4)}…${wallet.address.slice(-4)}`
            : "Connect wallet"}
        </span>
      </button>
      {open
        ? createPortal(
            <div
              className="modal-backdrop fixed inset-0 z-[80] grid place-items-center p-4"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setOpen(false);
              }}
            >
              <div
                ref={panel}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="wallet-title"
                className="modal-glass w-full max-w-md rounded-3xl p-6 outline-none"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="eyebrow">Solana account</p>
                    <h2 id="wallet-title" className="mt-2 text-2xl">
                      Your keys. Your connection.
                    </h2>
                  </div>
                  <button
                    aria-label="Close wallets"
                    onClick={() => setOpen(false)}
                    className="p-2"
                  >
                    <X size={20} />
                  </button>
                </div>
                {wallet.address ? (
                  <div className="mt-6">
                    <p className="text-sm">{wallet.name}</p>
                    <p className="data mt-3 break-all text-xs text-[var(--muted)]">
                      {wallet.address}
                    </p>
                    <button
                      className="button-secondary mt-5 w-full"
                      onClick={() => void wallet.disconnect()}
                    >
                      <SignOut />
                      Disconnect
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 space-y-2">
                    {wallets.map((w) => (
                      <div key={w.name} className="flex gap-2">
                        <button
                          disabled={busy}
                          className="button-secondary flex-1 justify-start py-3"
                          onClick={async () => {
                            setBusy(true);
                            setError("");
                            try {
                              await wallet.connect(w.name);
                              setOpen(false);
                            } catch (e) {
                              setError(
                                e instanceof Error
                                  ? e.message
                                  : "Connection failed",
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          <img
                            src={w.icon}
                            alt=""
                            width={27}
                            height={27}
                            className="rounded-md object-contain"
                          />
                          {w.name}
                        </button>
                        <a
                          href={w.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Get ${w.name}`}
                          className="button-secondary"
                        >
                          <ArrowUpRight size={16} />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-5 text-xs leading-6 text-[var(--muted)]">
                  Connect a Solana wallet for your account. Native XMR and ZEC
                  use separate wallets and settlement networks.
                </p>
                {error ? (
                  <p role="alert" className="mt-3 text-xs text-[var(--danger)]">
                    {error}
                  </p>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
