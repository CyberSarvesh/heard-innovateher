import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Heard",
    short_name: "Heard",
    description: "Log symptoms in seconds. Walk into the appointment with evidence. Private and offline.",
    start_url: "/app",
    display: "standalone",
    background_color: "#fbf7f2",
    theme_color: "#7a3e65",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
