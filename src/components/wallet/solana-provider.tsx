"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
type Provider = {
  publicKey?: { toString(): string };
  connect(): Promise<{ publicKey: { toString(): string } }>;
  disconnect(): Promise<void>;
  on?(event: string, callback: (key?: { toString(): string }) => void): void;
  removeListener?(
    event: string,
    callback: (key?: { toString(): string }) => void,
  ): void;
};
type WalletWindow = Window & {
  phantom?: { solana?: Provider };
  solflare?: Provider;
  backpack?: Provider;
  trustwallet?: { solana?: Provider };
};
const Context = createContext({
  address: "",
  name: "",
  connect: async (_name: string) => {},
  disconnect: async () => {},
});
export function SolanaProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const provider = useRef<Provider | null>(null);
  useEffect(() => {
    const p = provider.current;
    if (!p) return;
    const changed = (key?: { toString(): string }) => {
      setAddress(key?.toString() ?? "");
    };
    const off = () => {
      setAddress("");
      setName("");
    };
    p.on?.("accountChanged", changed);
    p.on?.("disconnect", off);
    return () => {
      p.removeListener?.("accountChanged", changed);
      p.removeListener?.("disconnect", off);
    };
  }, [name]);
  async function connect(wallet: string) {
    const w = window as WalletWindow;
    const p =
      wallet === "Phantom"
        ? w.phantom?.solana
        : wallet === "Solflare"
          ? w.solflare
          : wallet === "Backpack"
            ? w.backpack
            : w.trustwallet?.solana;
    if (!p)
      throw new Error(
        `Open snarkapi in ${wallet}’s browser or install its extension first.`,
      );
    const result = await p.connect();
    provider.current = p;
    setAddress(result.publicKey.toString());
    setName(wallet);
  }
  async function disconnect() {
    try {
      await provider.current?.disconnect();
    } finally {
      provider.current = null;
      setAddress("");
      setName("");
    }
  }
  return (
    <Context.Provider value={{ address, name, connect, disconnect }}>
      {children}
    </Context.Provider>
  );
}
export const useSolana = () => useContext(Context);
