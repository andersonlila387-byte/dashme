import { at, Head, Pager } from "@/components/admin-parts";
import { parsePage, people } from "@/server/overview";
import { requireAdmin } from "@/server/session";

export const metadata = { title: "People" };
export default async function People({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const { q, page: p } = await searchParams, page = parsePage(p), { rows, more } = await people(q, page);
  return <><Head title="People"><form className="search" role="search"><input name="q" type="search" aria-label="Search by username or email" placeholder="Username or email" defaultValue={q} /><button className="btn small">Search</button></form></Head>
    <section className="box">{rows.length ? <div className="scroll"><table><thead><tr><th>Person</th><th>Email</th><th>Can receive</th><th className="num">Wishes opened</th><th className="num">Gifts</th><th>Joined</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><b>{r.displayName}</b><small>@{r.username}</small>{r.suspendedAt && <span className="tag missing">Suspended</span>}</td><td>{r.email ?? "Not saved"}</td><td>{[r.bank, r.network].filter(Boolean).join(", ") || "Not set"}</td><td className="num">{r.opens}</td><td className="num">{r.gifts}</td><td>{at(r.joined)}</td></tr>)}</tbody></table></div> : <p className="empty">{q ? `No one matches "${q}".` : "No one has joined yet."}</p>}
      <Pager page={page} more={more} href={(n) => `/admin/people?${new URLSearchParams({ ...(q && { q }), page: String(n) })}`} /></section></>;
}
