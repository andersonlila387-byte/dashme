import type { MetadataRoute } from "next";
import { BRAND, DESCRIPTION } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return { name: BRAND, short_name: BRAND, description: DESCRIPTION, start_url: "/home", scope: "/", display: "standalone", background_color: "#ffd02b", theme_color: "#ffd02b",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] };
}
