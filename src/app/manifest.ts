import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PulseID Emergency Medical Card",
    short_name: "PulseID",
    start_url: "/",
    display: "standalone",
    background_color: "#0d1325",
    theme_color: "#0d1325",
    icons: [
      { src: "/pulseid-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pulseid-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
