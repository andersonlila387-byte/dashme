import { Nav } from "@/components/nav";
import { unopenedGifts } from "@/server/gifts";
import { unreadCount } from "@/server/greetings";
import { requireMember } from "@/server/session";

export const metadata = { robots: { index: false, follow: false } };
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireMember();
  const [notes, gifts] = await Promise.all([unreadCount(user.id), unopenedGifts(user.id)]);
  return <div className="app"><div className="phone"><Nav unread={notes + gifts} /><main id="main">{children}</main></div></div>;
}
