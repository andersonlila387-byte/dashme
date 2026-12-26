import Link from "next/link";
import { giftTitle } from "@/components/inbox-list";
import { Crumbs } from "@/components/crumbs";
import { GIFT_STATUS, type recentGifts } from "@/server/overview";

export const at = (d: Date) => <time dateTime={d.toISOString()}>{d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}</time>;
export function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return <header className="head"><div><Crumbs items={title === "Overview" ? [{ label: "Admin" }, { label: title }] : [{ label: "Admin", href: "/admin" }, { label: title }]} /><h1>{title}</h1></div>{children}</header>;
}
export const Status = ({ s }: { s: keyof typeof GIFT_STATUS }) => <span className={`tag ${s}`}>{GIFT_STATUS[s]}</span>;
export function GiftTable({ rows }: { rows: Awaited<ReturnType<typeof recentGifts>> }) {
  return <div className="scroll"><table><thead><tr><th>From</th><th>To</th><th>Gift</th><th>Status</th><th>Date</th></tr></thead><tbody>{rows.map((g) => <tr key={g.id}><td><b>{g.from}</b></td><td>@{g.to}</td><td>{giftTitle(g)}</td><td><Status s={g.status} /></td><td>{at(g.createdAt)}</td></tr>)}</tbody></table></div>;
}
export function Pager({ page, more, href }: { page: number; more: boolean; href: (p: number) => string }) {
  if (page === 1 && !more) return null;
  return <nav className="pager" aria-label="Pages">{page > 1 ? <Link href={href(page - 1)}>Previous</Link> : <span />}<span>Page {page}</span>{more ? <Link href={href(page + 1)}>Next</Link> : <span />}</nav>;
}
