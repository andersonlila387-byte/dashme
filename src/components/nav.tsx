"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const Icon = ({ href, label, d }: { href: string; label: string; d: string }) => {
  const on = usePathname().startsWith(href);
  return <Link className="icon" href={href} aria-label={label} title={label} aria-current={on ? "page" : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></Link>;
};
export function Nav({ unread }: { unread: number }) {
  const path = usePathname(), router = useRouter();
  const [toast, setToast] = useState(false);
  const before = useRef(unread);
  // Look for new arrivals while the app is on screen, and whenever someone comes back to it.
  useEffect(() => {
    const look = () => { if (document.visibilityState === "visible") router.refresh(); };
    const t = setInterval(look, 30_000);
    document.addEventListener("visibilitychange", look);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", look); };
  }, [router]);
  useEffect(() => {
    const more = unread > before.current;
    before.current = unread;
    if (!more) return;
    setToast(true);
    const t = setTimeout(() => setToast(false), 8000);
    return () => clearTimeout(t);
  }, [unread]);
  return <nav className="bar" aria-label="Main">
    <Icon href="/give" label="Give" d="M5 11h14v9H5zM3.500 7.500h17V11h-17zM12 7.500V20M12 7.500C9 1.500 5 4.500 8 7.500M12 7.500c3-6 7-3 4 0" />
    <div><Link href="/home" aria-current={path.startsWith("/home") ? "page" : undefined}>Share</Link>
      <Link href="/inbox" aria-current={path.startsWith("/inbox") ? "page" : undefined}>Inbox{unread > 0 && <b>{unread > 99 ? "99+" : unread}<span className="sr"> unopened</span></b>}</Link></div>
    <Icon href="/profile" label="Profile" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c1-8 14-8 15 0" />
    <div className="toasts" aria-live="polite">{toast && <Link href="/inbox" onClick={() => setToast(false)}>Something new just arrived. Open inbox</Link>}</div></nav>;
}
