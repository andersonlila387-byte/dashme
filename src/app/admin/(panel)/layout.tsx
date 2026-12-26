import { signOutAdmin } from "@/app/actions";
import { AdminNav } from "@/components/admin";
import { Logo } from "@/components/shell";
import { openReportCount } from "@/server/overview";
import { requireAdmin } from "@/server/session";

export const metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return <div className="admin"><aside><Logo href="/admin" /><AdminNav reports={await openReportCount()} />
    <div className="who"><small>{email}</small><form action={signOutAdmin}><button className="textlink">Sign out</button></form></div></aside><main id="main">{children}</main></div>;
}
