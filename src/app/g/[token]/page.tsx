import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportForm, Reveal } from "@/components/forms";
import { PublicShell } from "@/components/shell";
import { sharedCard } from "@/server/greetings";

export const metadata = { title: "Someone made you a card", description: "Tap to open it.", robots: { index: false } };
export default async function Card({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = await sharedCard(token);
  if (!c) notFound();
  return <PublicShell className="narrow"><h1 className="center">Someone made you a card</h1>
    <Reveal occasion={c.occasion} theme={c.theme} message={c.message} from={c.from === "Anonymous" ? "Someone who cares" : c.from}><Link className="btn lime" href="/create">Make one for someone else</Link></Reveal>
    <ReportForm kind="card" id={token} label="Report this card" /></PublicShell>;
}
