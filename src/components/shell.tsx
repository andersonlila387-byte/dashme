import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { Crumbs } from "./crumbs";
import { getViewer } from "@/server/session";

export const Logo = ({ href = "/" }: { href?: string }) => <Link className="logo" href={href}>
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M31 21C25 5 9 7 13 17c3 6 11 6 18 4zM33 21c6-16 22-14 18-4-3 6-11 6-18 4z" fill="#16130d" /><path d="M27 18c-3-6-10-6-9-3 1 3 5 3 9 3zM37 18c3-6 10-6 9-3-1 3-5 3-9 3z" fill="#ffd02b" /><rect x="27.5" y="14" width="9" height="8" rx="3.500" fill="#16130d" /><path d="M13 32h38v17a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5z" fill="#e8402a" /><rect x="9" y="20" width="46" height="13" rx="4" fill="#e8402a" /><path d="M13 33h38v3H13z" fill="#b92d1b" /><path d="M27 20h10v34H27z" fill="#fff6e0" /><path d="M27 33h10v3H27z" fill="#e8d9b4" /></svg>{BRAND}</Link>;

/** Public pages sit on the full colour ground. */
export async function PublicShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const v = await getViewer();
  return <div className="ground"><header className="top"><Logo />{v ? <Link className="btn glass small" href="/home">My link</Link> : <Link className="btn glass small" href="/start">Get my link</Link>}</header>
    <main id="main" className={className}>{children}</main>
    <footer className="foot"><Link href="/create">Make a card</Link><Link href="/help">Help</Link><Link href="/terms">Terms and guidelines</Link><Link href="/privacy">Privacy</Link></footer></div>;
}
export const Narrow = ({ title, lead, crumb, children }: { title: string; lead?: React.ReactNode; crumb?: string; children: React.ReactNode }) =>
  <PublicShell className="narrow">{crumb && <Crumbs seo items={[{ label: "Home", href: "/" }, { label: crumb }]} />}<div className="paper"><h1>{title}</h1>{lead && <p className="lead">{lead}</p>}{children}</div></PublicShell>;
