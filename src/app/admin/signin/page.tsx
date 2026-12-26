import { redirect } from "next/navigation";
import { EmailCodeForm } from "@/components/forms";
import { Logo } from "@/components/shell";
import { getAdmin } from "@/server/session";

export const metadata = { title: "Admin sign in", robots: { index: false, follow: false } };
export default async function SignIn() {
  if (await getAdmin()) redirect("/admin");
  const ready = !!process.env.ADMIN_EMAILS?.trim();
  return <div className="admin-in"><Logo /><main id="main" className="paper"><h1>Admin sign in</h1>
    {ready ? <><p>Enter your admin email and we&apos;ll send a 6-digit code.</p><EmailCodeForm kind="admin" /></>
      : <p>No admin is set up yet. Add your email to <code>ADMIN_EMAILS</code> in the app&apos;s settings, restart it, then come back here.</p>}</main></div>;
}
