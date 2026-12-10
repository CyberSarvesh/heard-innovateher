import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Heard",
    short_name: "Heard",
    description: "Log symptoms in seconds. Walk into the appointment with evidence. Private and offline.",
    start_url: "/app",
    display: "standalone",
    background_color: "#faf6f2",
    theme_color: "#7a3b63",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
