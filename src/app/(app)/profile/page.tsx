import { signOut, unblock } from "@/app/actions";
import { DeleteAccountForm, EmailCodeForm, GiftDetailsForm, PrivacyForm, ProfileForm } from "@/components/forms";
import { InstallApp } from "@/components/install";
import { appUrl } from "@/server/email";
import { myDetails } from "@/server/gifts";
import { listBlocks } from "@/server/greetings";
import { requireMember } from "@/server/session";

export const metadata = { title: "Profile" };
export default async function Profile() {
  const { user, profile, privacy } = await requireMember();
  const [blocks, details] = await Promise.all([listBlocks(user.id), myDetails(user.id)]);
  return <><h1>Profile</h1><div className="two">
    <section className="panel"><h2>Your page</h2><ProfileForm key={profile.username} profile={profile} host={appUrl().replace(/^https?:\/\//, "")} /></section>
    <section className="panel" id="gifts"><h2>Where gifts should go</h2><p>Gifts go straight to you. Fill in only what you want to receive.</p><GiftDetailsForm details={details} /></section>
    <section className="panel" id="privacy"><h2>Privacy</h2><PrivacyForm privacy={privacy} canEmail={!!user.email} /></section>
    <section className="panel"><h2>Blocked senders</h2>{blocks.length ? <ul className="plain">{blocks.map((b) => <li key={b.id} className="between"><span>{b.label}</span>
      <form action={unblock}><input type="hidden" name="id" value={b.id} /><button className="btn quiet small">Unblock</button></form></li>)}</ul> : <p>You haven&apos;t blocked anyone.</p>}</section>
    <section className="panel" id="save"><h2>{user.email ? "Your inbox is saved" : "Save your inbox"}</h2>
      {user.email ? <><p>You can open it on any phone with {user.email}.</p><form action={signOut}><button className="btn quiet">Sign out on this phone</button></form></>
        : <><p>Right now it only opens in this browser. If you lose this phone or clear your browser, it&apos;s gone. Add an email to open it anywhere, and to hear when a gift or message arrives.</p><EmailCodeForm kind="save" /></>}</section>
    <InstallApp saved={!!user.email} />
    <section className="panel"><h2>Delete</h2><DeleteAccountForm /></section></div></>;
}
