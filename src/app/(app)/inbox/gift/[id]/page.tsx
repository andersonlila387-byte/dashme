import { notFound } from "next/navigation";
import { GiftAnswer, Reveal } from "@/components/forms";
import { giftTitle } from "@/components/inbox-list";
import { Crumbs } from "@/components/crumbs";
import { giftItem } from "@/server/gifts";
import { requireMember } from "@/server/session";

export const metadata = { title: "Gift" };
export default async function Gift({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireMember();
  const g = await giftItem(user.id, (await params).id);
  if (!g) notFound();
  const where = g.kind === "money" ? "Check your bank app before you confirm. Don't rely on screenshots or text messages." : "Check your phone balance before you confirm.";
  return <><Crumbs items={[{ label: "Inbox", href: "/inbox" }, { label: g.openedAt ? `Gift from ${g.from}` : "New gift" }]} /><div className="stage"><h1 className="sr">Gift from {g.from}</h1>
    <Reveal key={g.id} gift occasion="general" theme="blue" title={`${giftTitle(g)} for you!`} message={g.note || "Enjoy it!"} from={`${g.from} says they sent this`} openId={g.id} opened={!!g.openedAt}>
      {g.status !== "received" && <p className="hint">{where}</p>}<GiftAnswer id={g.id} status={g.status} /></Reveal></div></>;
}
