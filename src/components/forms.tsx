"use client";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import * as act from "@/app/actions";
import type { State } from "@/app/actions";
import { BIO_MAX, MESSAGE_MAX, BANKS, NETWORKS, OCCASIONS, PROMPTS, REPORT_REASONS, THEMES, WISHES, type Occasion, type Prompt, type Theme, type Wish } from "@/lib/brand";
import { Art, Avatar, GiftBox, GreetingCard } from "./art";

type Action = (s: State, f: FormData) => Promise<State>;

export function Notice({ state }: { state: State }) {
  return <div aria-live="polite">{state.error ? <p className="notice bad">{state.error}</p> : state.ok ? <p className="notice good">{state.ok}</p> : null}</div>;
}
/** Submits through onSubmit so React doesn't clear what was typed when there's an error. */
export function useForm(action: Action) {
  const [state, run, pending] = useActionState(action, {});
  const [, start] = useTransition();
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    start(() => run(data));
  };
  return { state, pending, form: { action: run, onSubmit } };
}
function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} aria-describedby={hint ? `${id}h` : undefined} {...props} />{hint && <small id={`${id}h`}>{hint}</small>}</div>;
}

const toUsername = (v: string) => v.toLowerCase().replace(/[^a-z0-9_]/g, "");
export function StartForm() {
  const { state, pending, form } = useForm(act.start);
  const [name, setName] = useState("");
  const id = useId();
  return <form {...form} className="start">
    <label className="sr" htmlFor={id}>Pick a username</label>
    <div className="at"><span aria-hidden="true">@</span><input id={id} name="username" placeholder="pick a username" value={name} onChange={(e) => setName(e.target.value.replace(/[^A-Za-z0-9_]/g, ""))} minLength={3} maxLength={20} autoCapitalize="none" autoComplete="off" spellCheck={false} required /></div>
    <Notice state={state} /><button className="btn lime big" disabled={pending}>{pending ? "Making your link…" : "Get my link"}</button>
    <p className="terms">Anyone with your link can write to you. By continuing you agree to the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.</p>
  </form>;
}
/** Email, then the code sent to it. Saves this phone's inbox, or opens a saved one. */
const CODES = { save: [act.startSave, act.finishSave, "Save my inbox"], restore: [act.startRestore, act.finishRestore, "Open my inbox"], admin: [act.startAdmin, act.finishAdmin, "Sign in"] } as const;
export function EmailCodeForm({ kind }: { kind: keyof typeof CODES }) {
  const [send, check, label] = CODES[kind], a = useForm(send), b = useForm(check);
  const [email, setEmail] = useState(""), [edit, setEdit] = useState(false);
  if (!a.state.ok || edit) return <form {...a.form} onSubmit={(e) => { setEdit(false); a.form.onSubmit(e); }} className="stack">
    <Field label="Email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
    <Notice state={a.state.error ? a.state : {}} /><button className="btn" disabled={a.pending}>{a.pending ? "Sending…" : "Send me a code"}</button></form>;
  return <form {...b.form} className="stack">
    <input type="hidden" name="email" value={email} /><Notice state={b.state.error ? b.state : a.state} />
    <Field label="6-digit code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={9} required hint="It works for 15 minutes." />
    <button className="btn" disabled={b.pending}>{b.pending ? "Checking…" : label}</button>
    <button type="button" className="textlink" onClick={() => setEdit(true)}>Change email or send a new code</button></form>;
}

export function ProfileForm({ profile, host }: { profile: { username: string; displayName: string; bio: string; occasion: string | null; avatar: string }; host: string }) {
  const { state, pending, form } = useForm(act.saveProfile);
  const [name, setName] = useState(profile.username);
  const id = useId();
  return <form {...form} className="stack">
    <Field label="Display name" name="displayName" defaultValue={profile.displayName} maxLength={40} autoComplete="name" required />
    <Field label="Username" name="username" value={name} onChange={(e) => setName(toUsername(e.target.value))} minLength={3} maxLength={20} autoCapitalize="none" autoComplete="off" spellCheck={false} required
      hint={`Your link: ${host}/@${name || "yourname"}${name !== profile.username ? ". Your old link will stop working." : ""}`} />
    <Field label="Short bio (optional)" name="bio" defaultValue={profile.bio} maxLength={BIO_MAX} />
    <div className="field"><label htmlFor={id}>What are you celebrating? (optional)</label>
      <select id={id} name="occasion" defaultValue={profile.occasion ?? ""}><option value="">Nothing special</option>
        {Object.entries(OCCASIONS).filter(([k]) => k !== "general").map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}</select></div>
    <Swatches name="avatar" legend="Profile colour" initial={profile.avatar} />
    <Notice state={state} /><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
  </form>;
}
function Swatches({ name, legend, initial, value, onChange }: { name: string; legend: string; initial?: string; value?: string; onChange?: (v: Theme) => void }) {
  return <fieldset className="swatches"><legend>{legend}</legend>{Object.entries(THEMES).map(([k, t]) => <label key={k} title={t.label}>
    <input type="radio" name={name} value={k} {...(onChange ? { checked: value === k, onChange: () => onChange(k as Theme) } : { defaultChecked: initial === k })} />
    <span style={{ background: t.bg }}><span className="sr">{t.label}</span></span></label>)}</fieldset>;
}

type Privacy = { published: boolean; acceptGreetings: boolean; anonymousPolicy: string; showBio: boolean; showOccasion: boolean; emailOnGreeting: boolean };
export function PrivacyForm({ privacy: p, canEmail }: { privacy: Privacy; canEmail: boolean }) {
  const { state, pending, form } = useForm(act.savePrivacy);
  const Toggle = (name: keyof Privacy, label: string, hint: string) => <label className="toggle"><span><b>{label}</b><small>{hint}</small></span><input type="checkbox" role="switch" name={name} defaultChecked={!!p[name]} /></label>;
  return <form {...form} className="stack">
    {Toggle("published", "Page is live", "Turn off to hide your page from everyone.")}
    {Toggle("acceptGreetings", "Accept greetings", "Turn off to pause new greetings. Your page stays visible.")}
    <fieldset className="choices"><legend>Who can send anonymously?</legend>
      {([["everyone", "Anyone with my link"], ["members", "Only people with their own link"], ["off", "No one. A name is required"]] as const).map(([v, l]) =>
        <label key={v}><input type="radio" name="anonymousPolicy" value={v} defaultChecked={p.anonymousPolicy === v} />{l}</label>)}</fieldset>
    {Toggle("showBio", "Show my bio", "Visible to anyone who opens your page.")}
    {Toggle("showOccasion", "Show what I'm celebrating", "Visible to anyone who opens your page.")}
    {canEmail ? Toggle("emailOnGreeting", "Email me about new greetings", "The email never says who wrote or what they said.") : p.emailOnGreeting && <input type="hidden" name="emailOnGreeting" value="on" />}
    <Notice state={state} /><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save privacy settings"}</button>
  </form>;
}
export function DeleteAccountForm() {
  const { state, pending, form } = useForm(act.deleteAccount);
  return <details className="more"><summary>Delete my page</summary><form {...form} className="stack">
    <p>This permanently deletes your profile, link and inbox. It can&apos;t be undone.</p>
    <Field label="Type your username to confirm" name="username" autoCapitalize="none" autoComplete="off" spellCheck={false} required />
    <Notice state={state} /><button className="btn danger" disabled={pending}>{pending ? "Deleting…" : "Delete permanently"}</button></form></details>;
}
export function FindForm() {
  const { state, pending, form } = useForm(act.findPerson);
  return <form {...form} className="stack"><Field label="Their username or link" name="username" placeholder="@username" autoCapitalize="none" autoComplete="off" spellCheck={false} required />
    <Notice state={state} /><button className="btn" disabled={pending}>{pending ? "Looking…" : "Find their page"}</button></form>;
}
export function ReportForm({ kind, id, label }: { kind: "greeting" | "card" | "profile"; id: string; label: string }) {
  const { state, pending, form } = useForm(act.sendReport);
  const uid = useId();
  return <details className="more"><summary>{label}</summary>{state.ok ? <Notice state={state} /> : <form {...form} className="stack">
    <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
    <fieldset className="choices"><legend>What&apos;s wrong?</legend>{Object.entries(REPORT_REASONS).map(([k, l]) => <label key={k}><input type="radio" name="reason" value={k} required />{l}</label>)}</fieldset>
    <div className="field"><label htmlFor={uid}>Anything else we should know? (optional)</label><textarea id={uid} name="details" rows={3} maxLength={500} /></div>
    <Notice state={state} /><button className="btn" disabled={pending}>{pending ? "Sending…" : "Send report"}</button></form>}</details>;
}
export function ModerateForm({ id, canRemove, canSuspend }: { id: string; canRemove: boolean; canSuspend: boolean }) {
  const { state, pending, form } = useForm(act.resolveReport);
  return <form {...form} className="row"><input type="hidden" name="id" value={id} />
    <button className="btn quiet small" name="action" value="dismiss" disabled={pending}>Dismiss</button>
    {canRemove && <button className="btn small" name="action" value="remove" disabled={pending}>Remove greeting</button>}
    {canSuspend && <button className="btn danger small" name="action" value="suspend" disabled={pending}>Suspend page</button>}<Notice state={state} /></form>;
}

function useShare(url: string, text: string) {
  const [note, setNote] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setNote("Copied!"); }
    catch { setNote("Press and hold the link to copy it."); } // some in-app browsers refuse
  };
  const share = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ text, url }); } catch (e) { if ((e as Error).name !== "AbortError") copy(); }
  };
  return { note, copy, share };
}
const bare = (url: string) => url.replace(/^https?:\/\//, "").replace(/\?.*/, "");
export function ShareLink({ url, text }: { url: string; text: string }) {
  const { note, copy, share } = useShare(url, text);
  return <div className="share"><button type="button" className="btn hot" onClick={share}>Share</button>
    <h2>Your invite link</h2><div className="linkrow"><span>{bare(url)}</span><button type="button" onClick={copy}>{note === "Copied!" ? note : "Copy"}</button></div>
    <p className="note" aria-live="polite">{note}</p></div>;
}

export const WISH_LOOK: Record<Wish, Theme> = { christmas: "leaf", newyear: "blue", birthday: "coral", eid: "leaf", love: "rose", thanks: "marigold", friend: "sky", smile: "marigold" };
function Pick({ onClick, theme, occasion, text }: { onClick: () => void; theme: Theme; occasion: Occasion; text: string }) {
  const t = THEMES[theme];
  return <button type="button" onClick={onClick} style={{ background: t.bg, color: t.ink }}><Art occasion={occasion} theme={theme} /><b>{text}</b></button>;
}
type Card = { wish: Wish } | { ask: Prompt };
const fromHash = (hash: string): Card | null => {
  const [kind, key = ""] = hash.replace("#", "").split("-");
  return kind === "wish" && Object.hasOwn(WISHES, key) ? { wish: key as Wish } : kind === "ask" && Object.hasOwn(PROMPTS, key) ? { ask: key as Prompt } : null;
};
const firstly = <T extends string>(all: Record<T, unknown>, first: T) => [first, ...(Object.keys(all) as T[]).filter((k) => k !== first)];
/** Two steps: choose a card, then its message and link. The step is kept in the address, so the phone's Back button returns to the cards. */
export function SharePicker({ url, name, texts, wish, prompt, title, top, children }: { url: string; name: string; texts: Record<Wish, string>; wish: Wish; prompt: Prompt; title: string; top?: React.ReactNode; children?: React.ReactNode }) {
  const [mode, setMode] = useState<"wish" | "ask">("wish");
  const [card, setCard] = useState<Card | null>(null);
  const opened = useRef(false), heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const look = () => { const c = fromHash(location.hash); setCard(c); if (c) setMode("wish" in c ? "wish" : "ask"); };
    look();
    addEventListener("popstate", look);
    return () => removeEventListener("popstate", look);
  }, []);
  useEffect(() => { if (card) { scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); } }, [card]);
  const open = (c: Card) => { opened.current = true; history.pushState(null, "", "wish" in c ? `#wish-${c.wish}` : `#ask-${c.ask}`); setCard(c); };
  const back = () => { if (opened.current) return history.back(); history.replaceState(null, "", location.pathname); setCard(null); };
  if (card) return <><button type="button" className="crumb-back" onClick={back}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>All cards</button>
    <h1 ref={heading} tabIndex={-1}>{"wish" in card ? WISHES[card.wish].label : "Ask for messages"}</h1>
    {"wish" in card ? <WishStep key={card.wish} wish={card.wish} text={texts[card.wish]} url={`${url}/${card.wish}`} name={name} />
      : <><GreetingCard occasion={PROMPTS[card.ask].occasion} theme={PROMPTS[card.ask].theme} title={PROMPTS[card.ask].text} message="Friends open your link and write their answer." from="It lands in your inbox" /><ShareLink url={`${url}?p=${card.ask}`} text={`${PROMPTS[card.ask].text}:`} /></>}</>;
  return <><h1>{title}</h1>{top}
    <div className="segment tint" role="group" aria-label="What to share"><button type="button" aria-pressed={mode === "wish"} onClick={() => setMode("wish")}>Send a wish</button><button type="button" aria-pressed={mode === "ask"} onClick={() => setMode("ask")}>Ask for messages</button></div>
    <div className="picks" role="group" aria-label={mode === "wish" ? "Choose a wish" : "What to ask for"}>{mode === "wish"
      ? firstly(WISHES, wish).map((k) => <Pick key={k} onClick={() => open({ wish: k })} theme={WISH_LOOK[k]} occasion={WISHES[k].occasion} text={WISHES[k].label} />)
      : firstly(PROMPTS, prompt).map((k) => <Pick key={k} onClick={() => open({ ask: k })} theme={PROMPTS[k].theme} occasion={PROMPTS[k].occasion} text={PROMPTS[k].text} />)}</div>
    {children}</>;
}
function WishStep({ wish, text, url, name }: { wish: Wish; text: string; url: string; name: string }) {
  const { state, pending, form } = useForm(act.saveWish);
  const [value, setValue] = useState(text), [saved, setSaved] = useState(text);
  const id = useId(), t = THEMES[WISH_LOOK[wish]], sent = useRef(text);
  useEffect(() => { if (state.ok) setSaved(sent.current); }, [state]);
  const dirty = value !== saved;
  return <><form {...form} onSubmit={(e) => { sent.current = value; form.onSubmit(e); }} className="card words"><input type="hidden" name="wish" value={wish} />
      <header style={{ background: t.bg, color: t.ink }}><b>{WISHES[wish].hello}, <mark>their name</mark>!</b><Art occasion={WISHES[wish].occasion} theme={WISH_LOOK[wish]} /></header>
      <label htmlFor={id}>Your message</label><textarea id={id} name="message" rows={4} maxLength={300} required readOnly={pending} value={value} onChange={(e) => setValue(e.target.value)} />
      {dirty ? <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save message"}</button> : <small>Tap the message to change it. Each person sees their own name.</small>}<Notice state={dirty && !state.error ? {} : state} /></form>
    {dirty ? <p className="fine">Save your message to share it.</p> : <ShareLink url={url} text={`${name} has a wish for you. Open it:`} />}</>;
}

type Details = { bank: string | null; accountNumber: string | null; accountName: string | null; network: string | null; phone: string | null; airtime: boolean; data: boolean } | null;
export function GiftDetailsForm({ details: d }: { details: Details }) {
  const { state, pending, form } = useForm(act.saveGiftDetails);
  const id = useId();
  return <form {...form} className="stack">
    <h3>Money</h3>
    <Field label="Bank" name="bank" list={id + "b"} defaultValue={d?.bank ?? ""} maxLength={40} autoComplete="off" /><datalist id={id + "b"}>{BANKS.map((b) => <option key={b} value={b} />)}</datalist>
    <Field label="Account number" name="accountNumber" inputMode="numeric" defaultValue={d?.accountNumber ?? ""} maxLength={14} autoComplete="off" />
    <Field label="Account name" name="accountName" defaultValue={d?.accountName ?? ""} maxLength={60} autoComplete="off" hint="Exactly as your bank shows it." />
    <h3>Airtime and data</h3>
    <Field label="Phone number" name="phone" type="tel" defaultValue={d?.phone ?? ""} maxLength={20} autoComplete="tel-national" />
    <div className="field"><label htmlFor={id}>Network</label><select id={id} name="network" defaultValue={d?.network ?? ""}><option value="">Choose a network</option>{NETWORKS.map((n) => <option key={n}>{n}</option>)}</select></div>
    <label className="toggle"><b>Accept airtime</b><input type="checkbox" role="switch" name="airtime" defaultChecked={d?.airtime ?? false} /></label>
    <label className="toggle"><b>Accept data</b><input type="checkbox" role="switch" name="data" defaultChecked={d?.data ?? false} /></label>
    <p className="fine">Anyone who opens one of your wishes and taps Gift can see these. Never add your PIN, card number, BVN or password. No one needs those to send you a gift.</p>
    <Notice state={state} /><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save gift details"}</button></form>;
}
export function GiftAnswer({ id, status }: { id: string; status: string }) {
  const { state, pending, form } = useForm(act.answerGift);
  if (status === "received") return <p className="notice good">You confirmed this gift arrived.</p>;
  return <form {...form} className="inside"><input type="hidden" name="id" value={id} /><Notice state={state} />
    <button className="btn big" name="status" value="received" disabled={pending}>It arrived</button>
    {status === "sent" ? <button className="btn glass" name="status" value="missing" disabled={pending}>I haven&apos;t got it</button> : <p className="hint">You said it hasn&apos;t arrived. Tap &ldquo;It arrived&rdquo; if it does.</p>}</form>;
}

type SendProps = { to?: { username: string; displayName: string; avatar: string; policy: string; occasion: Occasion | null }; prompt?: Prompt; me: string | null; origin: string; start?: Occasion };
/** One screen: pick a look, type, send. With no `to`, it makes a card to share by link. */
export function GreetingForm({ to, prompt, me, origin, start }: SendProps) {
  const { state, pending, form } = useForm(to ? act.sendGreeting : act.createCard);
  const first: Occasion = start ?? (prompt ? PROMPTS[prompt].occasion : to?.occasion) ?? "general";
  const [occasion, setOccasion] = useState<Occasion>(first);
  const [theme, setTheme] = useState<Theme>(prompt ? PROMPTS[prompt].theme : OCCASIONS[first].theme);
  const [message, setMessage] = useState("");
  const [name, setName] = useState(to ? "" : me ?? "");
  const canHide = !!to && (to.policy === "everyone" || (to.policy === "members" && !!me));
  const [as, setAs] = useState(canHide ? "anonymous" : "named");
  const [preview, setPreview] = useState(false);
  const [idea, setIdea] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const done = to ? state.ok : state.url;
  useEffect(() => { if (done) { head.current?.focus(); scrollTo(0, 0); } }, [done]);
  const from = as === "anonymous" ? "Anonymous" : to && me ? me : name.trim();
  const needsName = !!to && as === "named" && !me;
  const t = THEMES[theme], ideas = OCCASIONS[occasion].ideas;
  const pick = (o: Occasion) => { setOccasion(o); setTheme(OCCASIONS[o].theme); setIdea(0); };

  if (done) return <section className="sent">
    <GiftBox className="box" /><h1 ref={head} tabIndex={-1}>{to ? "Sent!" : "Your card is ready"}</h1>
    {to ? <p>It&apos;s wrapped and waiting in {state.ok}&apos;s inbox{as === "anonymous" ? ". They'll see it as Anonymous." : `, from ${from}.`}</p> : <><p>Anyone with this link can open it, so send it only to the person it&apos;s for.</p><ShareLink url={origin + state.url} text="I made you something. Open it:" /></>}
    {to && !me && <Link className="btn lime" href="/start">Get my own link</Link>}
    <a className="btn clear" href={to ? `/@${to.username}` : "/create"}>{to ? "Send another" : "Make another"}</a></section>;

  return <form {...form} className="compose">
    {to && <input type="hidden" name="to" value={to.username} />}
    <input type="hidden" name="occasion" value={occasion} /><input type="hidden" name="theme" value={theme} /><input type="hidden" name="as" value={as} />
    {preview ? <><input type="hidden" name="message" value={message} /><GreetingCard occasion={occasion} theme={theme} message={message} from={from || "From you"} /></> :
      <div className="card write"><header style={{ background: t.bg, color: t.ink }}>
        {to ? <><Avatar name={to.displayName} color={to.avatar} size={52} /><div><small>@{to.username}</small><h1>{prompt ? PROMPTS[prompt].text : `Send ${to.displayName} a surprise`}</h1></div></> : <h1>{OCCASIONS[occasion].title}</h1>}
        <Art occasion={occasion} theme={theme} /></header>
        <label className="sr" htmlFor={id}>Your message</label>
        <textarea id={id} name="message" rows={4} maxLength={MESSAGE_MAX} required value={message} onChange={(e) => setMessage(e.target.value)} placeholder={to ? "Type something kind…" : "Write your card…"} />
        <div className="tools"><button type="button" onClick={() => { setMessage(ideas[idea % ideas.length]); setIdea(idea + 1); }}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" /></svg>Idea</button><small>{MESSAGE_MAX - message.length}</small></div></div>}

    <div className="stickers" role="group" aria-label="Card style">{(Object.keys(OCCASIONS) as Occasion[]).map((o) => <button type="button" key={o} aria-pressed={o === occasion} onClick={() => pick(o)}>
      <span style={{ background: THEMES[OCCASIONS[o].theme].bg }}><Art occasion={o} theme={OCCASIONS[o].theme} /></span>{OCCASIONS[o].label}</button>)}</div>

    {to ? <><div className="segment" role="group" aria-label="Send as">
      {canHide && <button type="button" aria-pressed={as === "anonymous"} onClick={() => setAs("anonymous")}>Anonymous</button>}
      <button type="button" aria-pressed={as === "named"} onClick={() => setAs("named")}>{me ? `As ${me}` : "With my name"}</button></div>
      <p className="hint">{!canHide ? `${to.displayName} asks senders to give a name.` : as === "anonymous" ? <>They won&apos;t see who you are. <Link href="/privacy">We keep limited records</Link> to stop abuse.</> : "They'll see your name."}</p></> : null}
    {(needsName || !to) && <input className="pillinput" name="senderName" aria-label={to ? "Your name" : "Your name (optional)"} placeholder={to ? "Your name" : "Your name (optional)"} value={name} maxLength={40} required={needsName} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />}
    <Notice state={state} />
    <button className="btn big" disabled={pending}>{pending ? "Sending…" : to ? "Send it" : "Get my link"}</button>
    {message.trim() && <button type="button" className="btn clear" onClick={() => setPreview(!preview)}>{preview ? "Keep editing" : "Preview the card"}</button>}
  </form>;
}

/** The box, then the card. `openId` marks an inbox item as opened. Works without animation or JavaScript. */
export function Reveal({ occasion, theme, message, from, openId, opened, title, gift, children }: { title?: string; gift?: boolean; occasion: Occasion; theme: Theme; message: string; from: string; openId?: string; opened?: boolean; children?: React.ReactNode }) {
  const [phase, setPhase] = useState<"wrapped" | "opening" | "open">(opened ? "open" : "wrapped");
  const card = useRef<HTMLDivElement>(null);
  const open = () => {
    if (openId) (gift ? act.markGiftOpened : act.markOpened)(openId).catch(() => {}); // the greeting must still open if this fails
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(still ? "open" : "opening");
    if (!still) setTimeout(() => setPhase("open"), 700);
  };
  const tapped = useRef(false);
  useEffect(() => { if (phase === "open" && tapped.current) card.current?.focus(); }, [phase]);
  return <div className="reveal">
    <noscript><style>{".reveal .wrapped{display:none}.reveal .inside{display:block!important}"}</style></noscript>
    {phase !== "open" && <div className={`wrapped ${phase}`}><button onClick={() => { tapped.current = true; open(); }} disabled={phase === "opening"}><GiftBox /><span className="tap">Tap to open</span></button></div>}
    <div className="inside" ref={card} tabIndex={-1} style={phase === "open" ? undefined : { display: "none" }}><GreetingCard occasion={occasion} theme={theme} message={message} from={from} title={title} />{children}</div></div>;
}
