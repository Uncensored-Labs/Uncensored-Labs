import { Footer } from "@/components/layout/footer";
export const metadata = {
  title: "Payments & rewards",
  description:
    "The Uncensored Labs payment model: Solana wallets, XMR and ZEC settlement, and inference usage rewards.",
};
export default function About() {
  return (
    <>
      <main>
        <section className="page-hero border-b border-[var(--line)]">
          <div className="shell py-16">
            <p className="eyebrow">The Uncensored Labs model</p>
            <h1 className="mt-5 max-w-4xl text-5xl sm:text-7xl">
              Use intelligence.
              <br />
              <span className="text-[var(--accent)]">
                Keep the value flowing.
              </span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              A Solana-connected inference experience, designed around native
              XMR and ZEC payments and rewards for eligible inference usage.
            </p>
          </div>
        </section>
        <section className="shell grid gap-5 py-12 md:grid-cols-3">
          {[
            [
              "solana",
              "Solana accounts",
              "Connect Phantom, Solflare, Backpack or Trust Wallet. Your wallet remains in control of its keys.",
              "Available",
            ],
            [
              "monero",
              "Pay in XMR or ZEC",
              "Choose a native privacy asset to fund inference. Settlement must verify the payment before a request runs.",
              "In development",
            ],
            [
              "zcash",
              "Earn from eligible usage",
              "The planned rewards flow returns value in XMR or ZEC. Eligibility, rates and funded payouts will be shown before participation.",
              "In development",
            ],
          ].map(([icon, title, copy, status]) => (
            <article key={title} className="glass-panel rounded-2xl p-7">
              <img src={`/brands/${icon}.png`} width={42} height={42} alt="" />
              <h2 className="mt-6 text-2xl">{title}</h2>
              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {copy}
              </p>
              <p className="mt-6 text-xs text-[var(--accent)]">{status}</p>
            </article>
          ))}
        </section>
        <section className="shell grid gap-12 border-t border-[var(--line)] py-12 md:grid-cols-2">
          <div>
            <p className="eyebrow">Available today</p>
            <h2 className="mt-4 text-3xl">Explore, compare, create.</h2>
            <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
              Live model discovery and text inference run through OpenRouter
              using your API key. Provider charges are billed to that account.
              Your wallet connects your Solana account.
            </p>
          </div>
          <div>
            <p className="eyebrow">Privacy, precisely</p>
            <h2 className="mt-4 text-3xl">
              Separate networks. Clear boundaries.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[var(--muted)]">
              Solana provides wallet identity. Monero and Zcash bring native privacy-coin settlement to the product roadmap. Explore the ZK ecosystem to discover the builders advancing verifiable computation.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
