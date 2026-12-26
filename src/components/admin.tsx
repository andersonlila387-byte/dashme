"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const ITEMS = [["/admin", "Overview", "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z"], ["/admin/gifts", "Gifts", "M5 11h14v9H5zM3.500 7.500h17V11h-17zM12 7.500V20M12 7.500C9 1.500 5 4.500 8 7.500M12 7.500c3-6 7-3 4 0"],
  ["/admin/people", "People", "M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c.500-7 12.500-7 13 0M16 5a3.300 3.300 0 0 1 0 6.300M18.500 14c2 .800 3 2.500 3 5"], ["/admin/reports", "Reports", "M5 21V4M5 4.500c5-3 8 3 14 0v9c-6 3-9-3-14 0"]] as const;
export function AdminNav({ reports }: { reports: number }) {
  const path = usePathname();
  return <nav aria-label="Admin">{ITEMS.map(([href, label, d]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span>{label}</span>
    {href === "/admin/reports" && reports > 0 && <b>{reports}<span className="sr"> open</span></b>}</Link>)}</nav>;
}

type Day = { day: string; n: number; received: number };
const short = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
/** Columns for gifts per day. Hover, or focus it and use the arrow keys, to read a day. */
export function DayChart({ days }: { days: Day[] }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(...days.map((d) => d.n));
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].find((s) => s * 4 >= max) ?? Math.ceil(max / 4), top = step * Math.max(1, Math.ceil(max / step));
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const key = (e: React.KeyboardEvent) => { const go = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!go) return; e.preventDefault(); setAt((i) => Math.min(days.length - 1, Math.max(0, (i ?? (go > 0 ? -1 : days.length)) + go))); };
  const d = at === null ? null : days[at], total = days.reduce((s, x) => s + x.n, 0);
  return <figure className="chart"><div className="plot" tabIndex={0} role="group" aria-label={`Gifts per day, ${total} in all. Use the left and right arrow keys to read each day.`} onKeyDown={key} onBlur={() => setAt(null)} onPointerLeave={() => setAt(null)}>
      {ticks.map((t) => <i key={t} className="grid" style={{ bottom: `${(t / top) * 100}%` }}><span>{t.toLocaleString("en-NG")}</span></i>)}
      <div className="cols">{days.map((x, i) => <span key={x.day} className={i === at ? "on" : ""} onPointerEnter={() => setAt(i)}><i style={{ height: `${(x.n / top) * 100}%` }} /></span>)}</div>
      {d && at !== null && <div className="tip" role="status" style={{ left: `${((at + 0.5) / days.length) * 100}%`, translate: `${-(at / days.length) * 100}%` }}><b>{d.n} {d.n === 1 ? "gift" : "gifts"}</b><span>{d.received} confirmed</span><span>{short(d.day)}</span></div>}</div>
    <div className="xaxis" aria-hidden="true"><span>{short(days[0].day)}</span><span>{short(days[Math.floor(days.length / 2)].day)}</span><span>{short(days[days.length - 1].day)}</span></div>
    <details><summary>Show as a table</summary><div className="scroll"><table><thead><tr><th>Day</th><th className="num">Gifts</th><th className="num">Confirmed</th></tr></thead><tbody>{days.filter((x) => x.n).map((x) => <tr key={x.day}><td>{short(x.day)}</td><td className="num">{x.n}</td><td className="num">{x.received}</td></tr>)}</tbody></table></div></details></figure>;
}
