import Link from "next/link";
import { SharePicker } from "@/components/forms";
import { InstallBar } from "@/components/install";
import type { Prompt, Wish } from "@/lib/brand";
import { appUrl } from "@/server/email";
import { myDetails, myWishes, opensFor } from "@/server/gifts";
import { requireMember } from "@/server/session";

export const metadata = { title: "Share" };
export default async function Home({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { user, profile, privacy } = await requireMember();
  const [details, texts, opens] = await Promise.all([myDetails(user.id), myWishes(user.id), opensFor(user.id)]);
  const isNew = (await searchParams).new, month = new Date().getMonth(), day = new Date().getDate();
  const wish: Wish = profile.occasion === "birthday" ? "birthday" : month === 11 ? (day < 27 ? "christmas" : "newyear") : month === 0 && day < 15 ? "newyear" : "smile";
  const prompt: Prompt = profile.occasion === "birthday" ? "birthday" : wish === "christmas" ? "christmas" : "surprise";
  if (!privacy.published) return <div className="empty big"><h1>Your page is hidden</h1><p>No one can open your links right now.</p><Link className="btn" href="/profile#privacy">Turn it back on</Link></div>;
  const giftable = details && (details.accountNumber || details.phone);
  return <SharePicker url={`${appUrl()}/@${profile.username}`} name={profile.displayName} texts={texts} wish={wish} prompt={prompt} title={isNew ? "Your link is live!" : "Share with everyone"}
    top={!giftable && <Link className="savebar" href="/profile#gifts"><b>Want gifts too?</b><span>Add your account or phone number, and your wishes get a Gift button.</span></Link>}>
    {opens.total > 0 && <section className="opens"><h2>{opens.total === 1 ? "1 person opened your wishes" : `${opens.total} people opened your wishes`}</h2><p>{opens.recent.map((o) => o.name).join(", ")}{opens.total > opens.recent.length && ` and ${opens.total - opens.recent.length} more`}</p></section>}
    <InstallBar /></SharePicker>;
}
