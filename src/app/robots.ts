import type { MetadataRoute } from "next";
import { appUrl } from "@/server/email";

// Personal pages stay crawlable so WhatsApp and others can show a preview; each one carries its own "noindex".
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/home", "/inbox", "/give", "/profile"] }, sitemap: `${appUrl()}/sitemap.xml` };
}
