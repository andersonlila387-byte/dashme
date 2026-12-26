import { Narrow } from "@/components/shell";
export const metadata = { title: "Help", description: "How wishes, gifts, anonymous messages and saving your inbox work.", alternates: { canonical: "/help" } };
export const dynamic = "force-dynamic";
export default function Page() {
  const mail = process.env.SUPPORT_EMAIL;
  return <Narrow title="Help" crumb="Help"><h2>How does it know it&apos;s me without a password?</h2><p>When you pick a username, we put a secret key in your browser. That browser is how you get in, so a different phone or browser won&apos;t open your inbox. That includes the browser inside apps like Instagram.</p>
    <h2>What if I change or lose my phone?</h2><p>Open Profile and save your inbox to an email while you still have the phone. Then you can open it anywhere with a code. Without that, we can&apos;t get it back.</p>
    <h2>Can I find out who sent an anonymous greeting?</h2><p>No. We don&apos;t reveal anonymous senders to recipients. If a greeting is abusive, report it and block the sender.</p>
    <h2>How do I stop anonymous greetings?</h2><p>Open Profile, then Privacy, and choose who can send anonymously. You can also pause greetings or hide your page.</p>
    <h2>How do gifts work?</h2><p>Add your bank account or phone number in your profile, then share a wish. After someone opens it, they can tap Gift, see where to send it, and send money, airtime or data from their own bank app. You confirm when it arrives.</p><h2>Someone says they sent a gift, but I don&apos;t have it</h2><p>Trust your bank app or phone balance, not a screenshot. We don&apos;t handle the money, so we can&apos;t trace or refund it.</p><h2>Contact and appeals</h2><p>{mail ? <>Write to <a href={`mailto:${mail}`}>{mail}</a>.</> : "A contact address will appear here before launch."}</p></Narrow>;
}
