import Link from "next/link";
import { notFound } from "next/navigation";
import { blockSender, deleteGreeting } from "@/app/actions";
import { ReportForm, Reveal } from "@/components/forms";
import { Crumbs } from "@/components/crumbs";
import { inboxItem } from "@/server/greetings";
import { requireMember } from "@/server/session";

export const metadata = { title: "Greeting" };
export default async function Item({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireMember();
  const item = await inboxItem(user.id, (await params).id);
  if (!item) notFound();
  return <><Crumbs items={[{ label: "Inbox", href: "/inbox" }, { label: item.opened ? `From ${item.from}` : "New surprise" }]} /><div className="stage"><h1 className="sr">Greeting from {item.from}</h1>
    <Reveal key={item.id} occasion={item.occasion} theme={item.theme} message={item.message} from={item.from} openId={item.id} opened={item.opened}>
      {item.unverifiedName && <p className="hint">The sender typed this name. We haven&apos;t checked who they are.</p>}
      {item.username ? <Link className="btn lime" href={`/@${item.username}`}>Send {item.from} something back</Link> : <Link className="btn lime" href="/home">Get more surprises</Link>}</Reveal></div>
    <section className="safety"><ReportForm kind="greeting" id={item.id} label="Report" />
      <details className="more"><summary>Block sender</summary><form action={blockSender}><input type="hidden" name="id" value={item.id} />
        <p>This deletes the greeting and stops new ones from the same person or browser. Someone determined could still try from another device.</p><button className="btn danger">Block and delete</button></form></details>
      <details className="more"><summary>Delete</summary><form action={deleteGreeting}><input type="hidden" name="id" value={item.id} /><p>It will disappear from your inbox.</p><button className="btn danger">Delete greeting</button></form></details></section></>;
}
