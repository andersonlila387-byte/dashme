import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito";
import "@fontsource-variable/fredoka";
import "./globals.css";
import { BRAND, DESCRIPTION, KEEP_OFFER } from "@/lib/brand";
import { appUrl } from "@/server/email";

export const metadata: Metadata = { metadataBase: new URL(appUrl()), title: { default: `${BRAND}: wishes and gifts from your friends`, template: `%s | ${BRAND}` }, description: DESCRIPTION, applicationName: BRAND,
  // Titles and descriptions for shared links are filled in from each page.
  openGraph: { type: "website", siteName: BRAND, locale: "en_NG" }, twitter: { card: "summary_large_image" }, appleWebApp: { title: BRAND }, formatDetection: { telephone: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffd02b" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><script dangerouslySetInnerHTML={{ __html: KEEP_OFFER }} /><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
