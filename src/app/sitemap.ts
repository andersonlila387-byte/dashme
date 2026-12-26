import type { MetadataRoute } from "next";
import { appUrl } from "@/server/email";

/** Only pages meant for everybody. People's own links are never listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/create", "/start", "/help", "/terms", "/privacy"].map((p) => ({ url: appUrl() + (p || "/") }));
}
