import Link from "next/link";
import { GiftBox } from "@/components/art";
import { GiftList, InboxList } from "@/components/inbox-list";
import { giftsFor } from "@/server/gifts";
import { inbox } from "@/server/greetings";
import { requireMember } from "@/server/session";

export const metadata = { title: "Inbox" };
export default async function Inbox({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { user } = await requireMember();
  const [items, gifts] = await Promise.all([inbox(user.id), giftsFor(user.id)]);
  const { done } = await searchParams;
  return <><h1 className="sr">Inbox</h1>
    {done === "deleted" && <p className="notice good" role="status">Greeting deleted.</p>}
    {done === "blocked" && <p className="notice good" role="status">Sender blocked and greeting deleted. You can undo the block in your profile.</p>}
    {items.length + gifts.length > 0 && !user.email && <Link className="savebar" href="/profile#save"><b>Save your inbox</b><span>Add an email to get alerts, and to keep it if you lose this phone.</span></Link>}
    {gifts.length > 0 && <><h2>Gifts</h2><GiftList gifts={gifts} /><h2>Messages</h2></>}
    {items.length ? <><InboxList items={items} />{items.length === 100 && <p className="fine">Showing your 100 most recent greetings.</p>}</>
      : gifts.length ? <p className="empty">No messages yet.</p> : <div className="empty big"><GiftBox /><h2>No greetings yet</h2><p>Share your link and surprises will land here, wrapped.</p><Link className="btn" href="/home">Get my link</Link></div>}</>;
}
