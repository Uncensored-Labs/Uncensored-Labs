import { Footer } from "@/components/layout/footer";
import { PlaygroundClient } from "@/components/playground/playground-client";

export const metadata = { title: "Playground", description: "Run Uncensored Labs inference, compare provider pricing, and approve each API request." };

export default async function PlaygroundPage({ searchParams }: { searchParams: Promise<{ model?: string }> }) {
  const { model } = await searchParams;
  return <><main><PlaygroundClient initialSlug={model} /></main><Footer /></>;
}

