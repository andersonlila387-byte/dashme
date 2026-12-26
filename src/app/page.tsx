import Link from "next/link";
import { Art, Avatar, GiftBox } from "@/components/art";
import { StartForm } from "@/components/forms";
import { jsonLd } from "@/components/crumbs";
import { PublicShell } from "@/components/shell";
import { BRAND, DESCRIPTION, OCCASIONS, PROMPTS, THEMES, type Occasion, type Prompt } from "@/lib/brand";
import { appUrl } from "@/server/email";
import { getViewer } from "@/server/session";

const Sticker = ({ p, answer }: { p: Prompt; answer: string }) => { const q = PROMPTS[p], t = THEMES[q.theme];
  return <div className="card sticker"><header style={{ background: t.bg, color: t.ink }}><b>{q.text}</b></header><p className="msg">{answer}</p></div>; };

export const metadata = { alternates: { canonical: "/" } };
export default async function Landing() {
  const v = await getViewer();
  return <PublicShell className="landing">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@type": "WebSite", name: BRAND, url: `${appUrl()}/`, description: DESCRIPTION }) }} />
    <section className="hero"><div className="say"><h1>Get surprises from your friends</h1><p>Send one wish to everyone. Each person sees their own name, and can gift you or write back.</p>
      {v ? <Link className="btn lime big" href="/inbox">Open my inbox</Link> : <><StartForm /><Link className="back" href="/restore">Had a link before? Get it back</Link></>}</div>
      <div className="scene" role="img" aria-label="Example questions and replies around a gift box"><Sticker p="nice" answer="You make everybody feel at home" /><Sticker p="birthday" answer="Eat plenty cake today!" /><GiftBox /><span className="bubble left">miss you!</span><span className="bubble right">you did it!!</span></div></section>
    <section className="sheet"><ol className="how"><li><Avatar name="1" color="blue" size={56} /><h2>Get your link</h2><p>Pick a username. No email or password.</p></li><li><Avatar name="2" color="coral" size={56} /><h2>Send a wish</h2><p>One link for everybody, with each person&apos;s name inside.</p></li><li><Avatar name="3" color="leaf" size={56} /><h2>Unwrap</h2><p>Get messages, airtime, data or money straight to you.</p></li></ol>
      <h2 className="mid">Or make a card for someone</h2><div className="stickers wrap">{(Object.keys(OCCASIONS) as Occasion[]).map((o) => <Link key={o} href={`/create?for=${o}`}><span style={{ background: THEMES[OCCASIONS[o].theme].bg }}><Art occasion={o} theme={OCCASIONS[o].theme} /></span>{OCCASIONS[o].label}</Link>)}</div>
      <p className="promise"><b>Anonymous, but safe.</b> Block, report or turn off anonymous messages any time. We keep limited records to stop abuse. <Link href="/privacy">How privacy works</Link></p></section>
  </PublicShell>;
}
