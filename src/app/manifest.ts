import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Uncensored Labs",
    short_name: "Uncensored Labs",
    description: "Chat with open models and explore AI tools.",
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#050505",
    icons: [
      {
        src: "/icon.svg?v=eye-v1",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

