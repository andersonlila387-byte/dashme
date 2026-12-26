import { Narrow } from "@/components/shell";
export const metadata = { title: "Privacy", description: "What we keep, who can see it, and how to delete it.", alternates: { canonical: "/privacy" } };
export default function Page() {
  return <Narrow title="Privacy" crumb="Privacy" lead="Draft for the first version. Have a lawyer review it before public launch."><h2>Anonymous means hidden from the recipient</h2>
    <p>When you send anonymously, the recipient doesn&apos;t see your name or page. It isn&apos;t perfect anonymity: we keep limited records so we can stop abuse.</p>
    <h2>What we keep</h2><ul><li>Your username and the profile you write. Your email, only if you choose to save your inbox with it.</li><li>The bank account and phone number you add for gifts, if you add any. Anyone who opens one of your wishes and taps Gift can see them.</li><li>The name you type when you open someone&apos;s wish, which that person can see. If you send a gift, we also keep what you said you sent.</li>
      <li>A secret key in your browser&apos;s cookies. It&apos;s how we know this phone is yours, and we store it in scrambled form. We don&apos;t read your phone&apos;s model, settings or other details to recognise you.</li><li>Greetings, and the page that sent them if the sender has one.</li>
      <li>A random ID in your browser&apos;s cookies, stored in scrambled form with greetings you send, so people can block a sender.</li><li>Short-lived counters based on a scrambled network address, to limit spam. We don&apos;t store the address with your greeting.</li></ul>
    <h2>Who can see it</h2><p>Your public page shows only what you allow in your profile. Your email is never shown. Administrators can see who has a page, who opened wishes and which gifts were sent. They can read a greeting only when someone reports it.</p>
    <h2>Deleting your data</h2><p>You can delete your page in your profile. That removes your profile and inbox straight away. Greetings you sent stay with the people who received them, no longer linked to you.</p></Narrow>;
}
