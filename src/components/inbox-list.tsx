import Link from "next/link";
import { GIFTS, naira, THEMES } from "@/lib/brand";
import type { GiftItem } from "@/server/gifts";
import type { InboxItem } from "@/server/greetings";

export const when = (d: Date) => {
  const min = Math.floor((Date.now() - d.getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  if (min < 1440) return `${Math.floor(min / 60)}h ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
};
export const giftTitle = (g: Pick<GiftItem, "kind" | "amount" | "plan">) => (g.kind === "data" ? `${g.plan} data` : `${naira(g.amount ?? 0)}${g.kind === "airtime" ? " airtime" : ""}`);
const STATUS = { sent: "Did it arrive?", received: "Received", missing: "Not received yet" };
export function GiftList({ gifts }: { gifts: GiftItem[] }) {
  return <ul className="inbox">{gifts.map((g) => <li key={g.id}><Link href={`/inbox/gift/${g.id}`} className={g.openedAt ? "" : "new"}>
    <span className="dot gift"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v11H3zM12 15.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /></svg></span>
    <span className="what"><b>{g.openedAt ? giftTitle(g) : "New gift!"}</b><span>From {g.from} · {g.openedAt ? STATUS[g.status] : <time dateTime={g.createdAt.toISOString()}>{when(g.createdAt)}</time>}</span></span>
    <svg className="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></Link></li>)}</ul>;
}
export function InboxList({ items }: { items: InboxItem[] }) {
  return <ul className="inbox">{items.map((i) => { const t = THEMES[i.theme]; return <li key={i.id}><Link href={`/inbox/${i.id}`} className={i.opened ? "" : "new"}>
    <span className="dot" style={{ background: t.bg }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" fill={t.a} /><path d="M3 7h18v4H3z" fill={t.b} /><path d="M10.500 7h3v14h-3z" fill={t.ink} /><path d="M12 7C9 1 4 4 7 7zm0 0c3-6 8-3 5 0z" fill={t.ink} /></svg></span>
    <span className="what"><b>{i.opened ? i.message : "New surprise!"}</b><span>From {i.from === "Anonymous" ? "someone" : i.from} · <time dateTime={i.createdAt.toISOString()}>{when(i.createdAt)}</time></span></span>
    <svg className="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></Link></li>; })}</ul>;
}
