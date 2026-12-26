import { GreetingForm } from "@/components/forms";
import { PublicShell } from "@/components/shell";
import { isOccasion } from "@/lib/brand";
import { appUrl } from "@/server/email";
import { getViewer } from "@/server/session";
export const metadata = { title: "Make a card", description: "Make a free card for a birthday, Christmas, Eid, a wedding or just because, and share it with a link.", alternates: { canonical: "/create" } };
export default async function Create({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const { for: o } = await searchParams;
  const v = await getViewer();
  return <PublicShell className="narrow"><GreetingForm me={v?.profile?.displayName ?? null} origin={appUrl()} start={isOccasion(o) ? o : undefined} /></PublicShell>;
}
