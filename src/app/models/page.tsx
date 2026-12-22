import type { Metadata } from "next";
import { ModelsExplorer } from "@/components/models/models-explorer";

export const metadata: Metadata = {
  title: "Explore the network",
  description: "Search Uncensored Labs tools by provider, price, availability, capability, and verified payment evidence.",
};

export default function ModelsPage() {
  return <ModelsExplorer />;
}

