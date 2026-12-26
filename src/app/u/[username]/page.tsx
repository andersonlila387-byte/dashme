import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { GreetingForm, ReportForm } from "@/components/forms";
import { PublicShell } from "@/components/shell";
import { isPrompt } from "@/lib/brand";
import { appUrl } from "@/server/email";
import { publicProfile } from "@/server/greetings";
import { getViewer } from "@/server/session";

type P = { params: Promise<{ username: string }>; searchParams: Promise<{ p?: string }> };
const load = cache(publicProfile);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await load((await params).username);
  return p ? { title: `Send ${p.displayName} a surprise`, description: `Write ${p.displayName} a greeting. No account needed.`, alternates: { canonical: `/@${p.username}` }, robots: { index: false } } : { title: "Page not found" };
}
export default async function Page({ params, searchParams }: P) {
  const p = await load((await params).username);
  if (!p) notFound();
  const v = await getViewer(), ask = (await searchParams).p;
  const mine = v?.user.id === p.userId;
  return <PublicShell className="narrow">{mine && <p className="notice good">This is what visitors see. <Link href="/home">Back to my link</Link></p>}
    {p.acceptGreetings ? <GreetingForm to={{ username: p.username, displayName: p.displayName, avatar: p.avatar, policy: p.anonymousPolicy, occasion: p.occasion }} prompt={isPrompt(ask) ? ask : undefined} me={v?.profile.displayName ?? null} origin={appUrl()} />
      : <div className="paper"><h1>{p.displayName} is taking a break</h1><p>They aren&apos;t accepting greetings right now.</p></div>}
    {p.bio && <p className="bio">&ldquo;{p.bio}&rdquo;</p>}
    {!mine && <ReportForm kind="profile" id={p.username} label="Report this page" />}</PublicShell>;
}
