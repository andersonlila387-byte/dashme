import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ReportForm } from "@/components/forms";
import { PublicShell } from "@/components/shell";
import { WishFlow } from "@/components/wish";
import { wishPage } from "@/server/gifts";
import { getViewer } from "@/server/session";

type P = { params: Promise<{ username: string; wish: string }> };
const load = cache(wishPage);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { username, wish } = await params, p = await load(username, wish);
  return p ? { title: `${p.displayName} has a wish for you`, description: "Tap to open it. It has your name on it.", robots: { index: false } } : { title: "Page not found" };
}
export default async function Page({ params }: P) {
  const { username, wish } = await params, p = await load(username, wish);
  if (!p) notFound();
  const v = await getViewer(), mine = v?.user.id === p.userId;
  return <PublicShell className="narrow">{mine && <p className="notice good">This is what people see. Type any name to try it.</p>}
    <WishFlow to={{ username: p.username, displayName: p.displayName }} wish={p.wish} message={p.message} me={v?.profile.displayName ?? null} mine={mine} />
    {!mine && <ReportForm kind="profile" id={p.username} label="Report this page" />}</PublicShell>;
}
