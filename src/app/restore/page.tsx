import Link from "next/link";
import { EmailCodeForm } from "@/components/forms";
import { Narrow } from "@/components/shell";
import { getViewer } from "@/server/session";
export const metadata = { title: "Get your link back", robots: { index: false } };
export default async function Page() {
  const v = await getViewer();
  if (v) return <Narrow title={`This phone already has @${v.profile.username}`}><p>A phone can hold one page at a time. To open a different one here, {v.user.email ? "sign out" : "save this one to an email and sign out, or delete it"} first.</p><Link className="btn" href="/profile#save">Go to my profile</Link></Narrow>;
  return <Narrow title="Get your link back" crumb="Get your link back" lead="Enter the email you saved your inbox with."><EmailCodeForm kind="restore" /><p className="fine">Didn&apos;t save it to an email? Then it only opens in the browser where you made it.</p></Narrow>;
}
