import type { MetadataRoute } from "next";

/** Makes the prototype installable as an app on phones and laptops. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Swiggy Campus",
    short_name: "Campus",
    description:
      "Fest orders, group treats and show-inspired food for students. A Swiggy Hackathon prototype.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ff5200",
    categories: ["food", "lifestyle"],
    icons: [
      { src: "/pwa-icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icons/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Fest Desk", url: "/fest" },
      { name: "Treat Planner", url: "/treat" },
      { name: "Scene-to-Plate", url: "/scene" },
    ],
  };
}
