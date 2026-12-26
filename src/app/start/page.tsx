import Link from "next/link";
import { redirect } from "next/navigation";
import { StartForm } from "@/components/forms";
import { PublicShell } from "@/components/shell";
import { getViewer } from "@/server/session";
export const metadata = { title: "Get your link", description: "Pick a username and get your own link for wishes, messages and gifts. No email or password.", alternates: { canonical: "/start" } };
export default async function Page() {
  if (await getViewer()) redirect("/home");
  return <PublicShell className="narrow"><h1 className="center huge">What should we call you?</h1><StartForm /><p className="center"><Link href="/restore">Had a link before? Get it back</Link></p></PublicShell>;
}
