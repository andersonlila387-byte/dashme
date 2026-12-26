import Link from "next/link";
import { GiftTable, Head, Pager } from "@/components/admin-parts";
import { GIFT_STATUS, giftPage, parsePage, type GiftStatus } from "@/server/overview";
import { requireAdmin } from "@/server/session";

export const metadata = { title: "Gifts" };
export default async function Gifts({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdmin();
  const q = await searchParams, page = parsePage(q.page);
  const status = q.status && Object.hasOwn(GIFT_STATUS, q.status) ? (q.status as GiftStatus) : undefined;
  const { rows, more } = await giftPage(status, page);
  const url = (s?: string, p = 1) => `/admin/gifts?${new URLSearchParams({ ...(s && { status: s }), ...(p > 1 && { page: String(p) }) })}`;
  return <><Head title="Gifts"><nav className="range" aria-label="Status">{[[undefined, "All"] as const, ...Object.entries(GIFT_STATUS)].map(([k, l]) => <Link key={l} href={url(k)} aria-current={k === status ? "true" : undefined}>{l}</Link>)}</nav></Head>
    <section className="box">{rows.length ? <GiftTable rows={rows} /> : <p className="empty">No gifts here.</p>}<Pager page={page} more={more} href={(p) => url(status, p)} /></section></>;
}
