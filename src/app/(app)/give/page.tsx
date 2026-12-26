import Link from "next/link";
import { FindForm } from "@/components/forms";
export const metadata = { title: "Give" };
export default function Give() {
  return <><h1>Give</h1><div className="two"><section className="panel"><h2>They have a page</h2><p>Send a greeting straight to their inbox.</p><FindForm /></section>
    <section className="panel"><h2>They don&apos;t have a page</h2><p>Make a card and send them the link yourself, on WhatsApp or anywhere else.</p><Link className="btn" href="/create">Make a card</Link></section></div></>;
}
