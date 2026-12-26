import Link from "next/link";
import { appUrl } from "@/server/email";

export type Crumb = { label: string; href?: string };
/** The last item is the page you're on. `seo` also describes the trail to search engines. */
export function Crumbs({ items, seo }: { items: Crumb[]; seo?: boolean }) {
  const list = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href && { item: appUrl() + c.href }) })) };
  return <nav className="crumbs" aria-label="Breadcrumb"><ol>{items.map((c) => <li key={c.label}>{c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>)}</ol>
    {seo && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(list) }} />}</nav>;
}
export const jsonLd = (v: object) => JSON.stringify(v).replace(/</g, "\\u003c");
