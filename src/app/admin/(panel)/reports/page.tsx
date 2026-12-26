import { ModerateForm } from "@/components/forms";
import { at, Head } from "@/components/admin-parts";
import { isReason, REPORT_REASONS } from "@/lib/brand";
import { auditLog, openReports } from "@/server/greetings";
import { requireAdmin } from "@/server/session";

export const metadata = { title: "Reports" };
export default async function Reports() {
  await requireAdmin();
  const [reports, log] = await Promise.all([openReports(), auditLog()]);
  return <><Head title="Reports" /><div className="split"><div className="stack">{reports.length ? reports.map((r) => <section className="box" key={r.id}>
      <div className="between"><h2>{isReason(r.reason) ? REPORT_REASONS[r.reason] : r.reason}</h2>{at(r.createdAt)}</div><blockquote>{r.greetingId ? r.message : `Profile @${r.username}: ${r.displayName}. ${r.bio}`}</blockquote>
      {r.greetingId && <p className="fine">Signed: {r.senderName ?? (r.hasSender ? "someone with a page" : "anonymous, no page")}{r.removedAt && ". Already removed"}</p>}{r.details && <p>Reporter wrote: {r.details}</p>}
      <ModerateForm id={r.id} canRemove={!!r.greetingId && !r.removedAt} canSuspend={!r.greetingId || !!r.hasSender} /></section>) : <section className="box"><p className="empty">No open reports.</p></section>}</div>
    <section className="box"><h2>Decisions</h2>{log.length ? <ul className="feed">{log.map((l) => <li key={l.id}><span>{l.actorEmail}: {l.action}</span>{at(l.createdAt)}</li>)}</ul> : <p className="empty">None yet.</p>}</section></div></>;
}
