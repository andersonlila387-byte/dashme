"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import * as act from "@/app/actions";
import { GIFTS, WISHES, type GiftKind, type Wish } from "@/lib/brand";
import type { Destination } from "@/server/gifts";
import { GiftBox, GreetingCard } from "./art";
import { Notice, useForm, WISH_LOOK } from "./forms";

const GIFT_ICON: Record<GiftKind, string> = {
  money: "M3 7h18v11H3zM12 15.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10h.01M18 15h.01",
  airtime: "M8 3h8a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 16 21H8a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 8 3zM11 18h2",
  data: "M4 10c4.500-4.500 11.500-4.500 16 0M7 13.500c3-3 7-3 10 0M12 18h.01",
};
type To = { username: string; displayName: string };

/** Name first, then the wish with that name on it, and only then the gift. */
export function WishFlow({ to, wish, message, me, mine }: { to: To; wish: Wish; message: string; me: string | null; mine: boolean }) {
  const w = WISHES[wish];
  const [name, setName] = useState(me ?? "");
  const [open, setOpen] = useState<{ name: string; offers: GiftKind[] } | null>(null);
  const [step, setStep] = useState<"name" | "opening" | "wish" | "gift">("name");
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (step === "wish" || step === "gift") { top.current?.focus(); scrollTo(0, 0); } }, [step]);
  const submit = (e: React.FormEvent) => { e.preventDefault(); start(async () => {
    const r = await act.openWish(to.username, wish, name);
    if ("error" in r) return setError(r.error);
    setOpen(r);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setStep("wish");
    setStep("opening"); setTimeout(() => setStep("wish"), 700);
  }); };
  if (step === "gift" && open) return <div ref={top} tabIndex={-1}><Gift to={to} offers={open.offers} me={me} back={() => setStep("wish")} /></div>;
  if (step === "wish" && open) return <div className="inside" ref={top} tabIndex={-1}>
    <GreetingCard occasion={w.occasion} theme={WISH_LOOK[wish]} title={`${w.hello}, ${open.name}!`} message={message} from={`From ${to.displayName}`} />
    {!mine && open.offers.length > 0 && <button className="btn big" onClick={() => setStep("gift")}>Gift {to.displayName}</button>}
    {!mine && <Link className="btn glass" href={`/@${to.username}`}>Send a message back</Link>}
    {!me && <Link className={open.offers.length ? "btn glass" : "btn big"} href="/start">Get my own link</Link>}
    {!me && <p className="hint">Send your own wishes, with everyone&apos;s name on them.</p>}</div>;
  return <form className={`wrapped ask ${step === "opening" ? "opening" : ""}`} onSubmit={submit}>
    <h1>{to.displayName} has a wish for you</h1><GiftBox />
    <input className="pillinput" aria-label="Your name" placeholder="What's your name?" value={name} maxLength={40} required autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
    <Notice state={error ? { error } : {}} />
    <button className="btn big" disabled={busy || step === "opening"}>{busy ? "Unwrapping…" : "Open it"}</button>
    <p className="hint">{to.displayName} will see that you opened it.</p></form>;
}

function Copy({ label, value, shown = value }: { label: string; value: string; shown?: string }) {
  const [done, setDone] = useState(false);
  return <div className="copyrow"><span><small>{label}</small><b>{shown}</b></span><button type="button" aria-label={`Copy ${label.toLowerCase()}`} onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); } catch { setDone(false); } }}>{done ? "Copied!" : "Copy"}</button></div>;
}
function Gift({ to, offers, me, back }: { to: To; offers: GiftKind[]; me: string | null; back: () => void }) {
  const [dest, setDest] = useState<Destination | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const { state, pending, form } = useForm(act.recordGift);
  const id = useId();
  const pick = (k: GiftKind) => start(async () => { const r = await act.giftDestination(to.username, k); if ("error" in r) setError(r.error); else { setError(""); setDest(r); } });
  if (state.ok) return <section className="sent"><GiftBox className="box" /><h1>Gift sent!</h1><p>We&apos;ve told {state.ok} to look out for it. They&apos;ll confirm once it arrives.</p>
    {me ? <Link className="btn big" href="/home">Back to my link</Link> : <Link className="btn big" href="/start">Get my own link</Link>}</section>;
  if (!dest) return <section className="stack"><h1 className="center">Gift {to.displayName}</h1>
    <div className="kinds">{offers.map((k) => <button key={k} disabled={busy} onClick={() => pick(k)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={GIFT_ICON[k]} /></svg><span><b>{GIFTS[k].label}</b><small>{GIFTS[k].hint}</small></span></button>)}</div>
    <Notice state={error ? { error } : {}} /><button className="btn clear" onClick={back}>Back to the wish</button></section>;
  const noun = GIFTS[dest.kind].noun;
  return <form {...form} className="paper"><input type="hidden" name="to" value={to.username} /><input type="hidden" name="kind" value={dest.kind} />
    <div className="step"><h2>1. Send the {noun}</h2><p>{dest.kind === "money" ? "Transfer from your bank app to:" : `Send ${noun} from your bank app or by USSD to:`}</p></div>
    {dest.kind === "money" ? <div className="dest"><Copy label="Account number" value={dest.accountNumber} /><p><small>Bank</small><b>{dest.bank}</b></p><p><small>Account name</small><b>{dest.accountName}</b></p></div>
      : <div className="dest"><Copy label="Phone number" value={dest.phone} shown={dest.phone.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3")} /><p><small>Network</small><b>{dest.network}</b></p></div>}
    <p className="fine">{dest.kind === "money" ? "Make sure your bank shows this same account name before you send. " : ""}It goes straight to {to.displayName}. We don&apos;t handle the money and can&apos;t reverse it, so only gift someone you know.</p>
    <div className="step"><h2>2. Tell {to.displayName}</h2></div>
    <div className="field"><label htmlFor={id}>{dest.kind === "data" ? "How much data did you send?" : "How much did you send?"}</label>
      {dest.kind === "data" ? <input id={id} name="plan" placeholder="2GB" maxLength={20} required /> : <input id={id} name="amount" inputMode="numeric" placeholder="₦5,000" maxLength={12} required />}</div>
    <div className="field"><label htmlFor={id + "n"}>Add a note (optional)</label><input id={id + "n"} name="note" maxLength={200} placeholder="Enjoy your day!" /></div>
    <Notice state={state.error ? state : {}} /><button className="btn big" disabled={pending}>{pending ? "Telling them…" : "I've sent it"}</button>
    <button type="button" className="btn clear" onClick={() => setDest(null)}>Choose another gift</button></form>;
}
