import { OCCASIONS, THEMES, type Occasion, type Theme } from "@/lib/brand";

/* Flat illustrations, one per occasion, drawn in the card's own two colours (a, b). */
type C = { a: string; b: string; ink: string };
const petals = [0, 60, 120, 180, 240, 300];
const ART: Record<Occasion, (c: C) => React.ReactNode> = {
  general: ({ a, b }) => <>
    <rect x="40" y="70" width="120" height="84" rx="8" fill={b} /><path d="M40 78l60 46 60-46v-2a6 6 0 0 0-6-6H46a6 6 0 0 0-6 6z" fill={a} />
    <path d="M100 58c-9-9-21-15-21-26 0-12 15-15 21-4 6-11 21-8 21 4 0 11-12 17-21 26z" fill={a} /></>,
  birthday: ({ a, b, ink }) => <>
    <path d="M36 112h128v44a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8z" fill={a} /><path d="M58 76h84v36H58z" fill={b} />
    <path d="M36 112h128v14c-11 12-21 0-32 0s-21 12-32 0-21 12-32 0-21 12-32 0z" fill={b} />
    {[74, 100, 126].map((x) => <g key={x}><path d={`M${x - 3} 50h6v26h-6z`} fill={ink} /><path d={`M${x} 28c8 10 6 18 0 18s-8-8 0-18z`} fill={a} /></g>)}</>,
  christmas: ({ a, b, ink }) => <>
    <path d="M100 18v26" stroke={ink} strokeWidth="3" /><rect x="88" y="42" width="24" height="16" rx="3" fill={a} /><circle cx="100" cy="112" r="56" fill={b} />
    <path d="M46 98c36 14 72 14 108 0l2 24c-38 14-74 14-112 0z" fill={a} /><path d="M68 80c5-10 12-16 22-19" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".7" /></>,
  love: ({ a, b }) => <>
    <path d="M118 132c-32-26-58-44-58-72 0-32 42-40 58-8 16-32 58-24 58 8 0 28-26 46-58 72z" fill={b} transform="translate(-6 -14) scale(.9)" />
    <path d="M86 170c-34-28-62-47-62-77 0-34 45-42 62-9 17-33 62-25 62 9 0 30-28 49-62 77z" fill={a} /></>,
  friendship: ({ a, b, ink }) => <>
    <circle cx="74" cy="96" r="52" fill={a} /><circle cx="126" cy="112" r="52" fill={b} />
    <g fill="none" strokeWidth="5" strokeLinecap="round"><path d="M52 106c8 16 26 18 36 6" stroke={b} /><path d="M116 124c8 14 26 16 36 4" stroke={ink} /></g>
    <g fill={b}><circle cx="56" cy="86" r="5" /><circle cx="82" cy="86" r="5" /></g><g fill={ink}><circle cx="122" cy="102" r="5" /><circle cx="148" cy="102" r="5" /></g></>,
  appreciation: ({ a, b, ink }) => <>
    <path d="M100 100c-6 30-4 50 2 80" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M101 146c14-22 34-24 46-20-6 18-24 28-46 20z" fill={ink} />
    {petals.map((r) => <ellipse key={r} cx="100" cy="46" rx="18" ry="28" fill={b} transform={`rotate(${r} 100 78)`} />)}<circle cx="100" cy="78" r="17" fill={a} /></>,
  congratulations: ({ a, b }) => <>
    <path d="M60 40h80v34a40 40 0 0 1-80 0z" fill={a} /><path d="M60 50H36c0 28 12 40 30 42M140 50h24c0 28-12 40-30 42" stroke={a} strokeWidth="8" fill="none" />
    <path d="M94 112h12v26H94z" fill={a} /><path d="M66 138h68v24H66z" fill={b} /><path d="M100 52l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill={b} /></>,
  graduation: ({ a, b, ink }) => <>
    <path d="M56 92v38c22 20 66 20 88 0V92z" fill={b} /><path d="M100 44l80 36-80 36-80-36z" fill={a} /><path d="M100 80l58 14v38" stroke={ink} strokeWidth="4" fill="none" /><path d="M151 130h14l4 26h-22z" fill={ink} /></>,
  wedding: ({ a, b }) => <>
    <circle cx="76" cy="118" r="40" fill="none" stroke={a} strokeWidth="13" /><circle cx="124" cy="118" r="40" fill="none" stroke={b} strokeWidth="13" />
    <path d="M100 86.500a40 40 0 0 1 16 31" fill="none" stroke={a} strokeWidth="13" /><path d="M124 78l-20-22 9-14h22l9 14z" fill={b} /><path d="M104 56h40l-20 22z" fill={a} opacity=".5" /></>,
  newyear: ({ a, b }) => <>
    <g strokeWidth="9" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <path key={r} d="M86 60V34" stroke={a} transform={`rotate(${r} 86 86)`} />)}
      {[0, 60, 120, 180, 240, 300].map((r) => <path key={r} d="M146 122v-14" stroke={b} transform={`rotate(${r} 146 138)`} />)}</g>
    <circle cx="86" cy="86" r="11" fill={b} /><circle cx="146" cy="138" r="7" fill={a} /><path d="M86 122c2 20-2 36-12 52" stroke={b} strokeWidth="5" strokeLinecap="round" fill="none" /></>,
  eid: ({ a, b }) => <>
    <path d="M124 34a68 68 0 1 0 38 98A56 56 0 1 1 124 34z" fill={a} /><path d="M142 62l7 16 17 2-13 11 4 17-15-9-15 9 4-17-13-11 17-2z" fill="#fff" /><path d="M46 24v26" stroke={b} strokeWidth="4" /><path d="M34 50h24l5 12-8 24H37l-8-24z" fill={b} /></>,
};

export function Art({ occasion, theme, className }: { occasion: Occasion; theme: Theme; className?: string }) {
  return <svg viewBox="0 0 200 200" className={className} aria-hidden="true">{ART[occasion](THEMES[theme])}</svg>;
}

/** The two-tone card: colour and picture on top, the words below. */
export function GreetingCard({ occasion, theme, message, from, title }: { occasion: Occasion; theme: Theme; message: string; from: string; title?: string }) {
  const t = THEMES[theme];
  return (
    <article className="card">
      <header style={{ background: t.bg, color: t.ink }}><b>{title ?? OCCASIONS[occasion].title}</b><Art occasion={occasion} theme={theme} /></header>
      <p className={message.length > 140 ? "msg long" : "msg"}>{message}</p>
      <p className="from">{from}</p>
    </article>
  );
}

export function Avatar({ name, color, size = 48 }: { name: string; color: string; size?: number }) {
  const t = THEMES[color as Theme] ?? THEMES.blue;
  return <span className="avatar" aria-hidden="true" style={{ background: t.bg, color: t.ink, width: size, height: size, fontSize: size * 0.44 }}>{[...name][0]?.toUpperCase()}</span>;
}

/** The wrapped box. The lid is its own group, so it can lift. */
export function GiftBox({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true">
      <ellipse cx="160" cy="296" rx="128" ry="12" fill="#16130d" opacity=".18" />
      <path d="M48 138h224v142a14 14 0 0 1-14 14H62a14 14 0 0 1-14-14z" fill="#e8402a" /><path d="M196 138h76v142a14 14 0 0 1-14 14h-62z" fill="#c92f1b" />
      <path d="M138 138h44v156h-44z" fill="#fff6e0" /><path d="M48 138h224v14H48z" fill="#16130d" opacity=".16" />
      <g className="lid">
        <path d="M154 78C120 20 62 22 66 54c3 26 52 30 88 24z" fill="#fff6e0" /><path d="M166 78c34-58 92-56 88-24-3 26-52 30-88 24z" fill="#ffffff" />
        <path d="M142 70c-22-30-52-28-50-16 1 12 26 16 50 16zM178 70c22-30 52-28 50-16-1 12-26 16-50 16z" fill="#e0cfa6" />
        <rect x="34" y="84" width="252" height="54" rx="10" fill="#f4573f" /><path d="M200 84h76a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10h-76z" fill="#e8402a" />
        <path d="M134 84h52v54h-52z" fill="#ffffff" /><rect x="140" y="58" width="40" height="32" rx="10" fill="#f1e3c0" />
      </g>
    </svg>
  );
}
