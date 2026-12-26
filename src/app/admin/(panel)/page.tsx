import Link from "next/link";
import { DayChart } from "@/components/admin";
import { at, GiftTable, Head } from "@/components/admin-parts";
import { GIFTS, naira, type GiftKind } from "@/lib/brand";
import { activity, GIFT_STATUS, giftsPerDay, parseRange, periodStats, RANGES, recentGifts, type GiftStatus } from "@/server/overview";
import { requireAdmin } from "@/server/session";

export const metadata = { title: "Overview" };
const num = (n: number) => n.toLocaleString("en-NG");
const Delta = ({ now, before, money }: { now: number; before: number; money: boolean }) => {
  if (!before) return <p>{now ? "None the period before" : "Nothing yet"}</p>;
  const pct = Math.round(((now - before) / before) * 100);
  return <p><span className={pct > 0 ? "up" : pct < 0 ? "down" : ""}>{pct > 0 ? "▲ " : pct < 0 ? "▼ " : ""}{Math.abs(pct)}%</span> from {money ? naira(before) : num(before)}</p>;
};
function Bars({ items }: { items: { label: string; n: number; tone?: string }[] }) {
  const max = Math.max(1, ...items.map((i) => i.n));
  return <ul className="bars">{items.map((i) => <li key={i.label}><span>{i.label}</span><i className={i.tone}><u style={{ width: `${(i.n / max) * 100}%` }} /></i><b>{num(i.n)}</b></li>)}</ul>;
}
export default async function Overview({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  const range = parseRange((await searchParams).days), days = RANGES[range];
  const [s, perDay, latest, feed] = await Promise.all([periodStats(range), giftsPerDay(range), recentGifts(), activity()]);
  const cards = [["Confirmed gift value", naira(s.value.now), s.value], ["Gifts reported", num(s.gifts.now), s.gifts], ["Wishes opened", num(s.opens.now), s.opens], ["New people", num(s.people.now), s.people], ["Messages and cards", num(s.messages.now), s.messages]] as const;
  return <><Head title="Overview"><nav className="range" aria-label="Period">{Object.entries(RANGES).map(([k, l]) => <Link key={k} href={`/admin?days=${k}`} aria-current={k === range ? "true" : undefined}>{l}</Link>)}</nav></Head>
    <dl className="kpis">{cards.map(([label, value, v]) => <div key={label}><dt>{label}</dt><dd>{value}</dd><Delta now={v.now} before={v.before} money={v === s.value} /></div>)}</dl>
    <div className="split"><section className="box"><h2>Gifts per day</h2><DayChart days={perDay} /></section>
      <section className="box"><h2>Gift status</h2><Bars items={(Object.keys(GIFT_STATUS) as GiftStatus[]).map((k) => ({ label: GIFT_STATUS[k], n: s.statuses[k], tone: k }))} />
        <h2>Gift type</h2><Bars items={(Object.keys(GIFTS) as GiftKind[]).map((k) => ({ label: GIFTS[k].label, n: s.kinds[k] }))} /></section></div>
    <div className="split"><section className="box"><div className="between"><h2>Latest gifts</h2><Link href="/admin/gifts">See all</Link></div>{latest.length ? <GiftTable rows={latest} /> : <p className="empty">No gifts yet.</p>}</section>
      <section className="box"><h2>Activity</h2>{feed.length ? <ul className="feed">{feed.map((f, i) => <li key={i}><span>{f.text}</span>{at(f.at)}</li>)}</ul> : <p className="empty">Nothing has happened yet.</p>}</section></div>
    <p className="fine">People send gifts to each other directly. These figures are what givers and receivers told us, not checked payments. Values leave out data bundles. Changes compare with the {days} before.</p></>;
}
