"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";

type Offer = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
declare global { interface Window { installOffer?: Offer | null } }
type Way = "tap" | "ios" | "menu" | "done";

function useInstall() {
  const [way, setWay] = useState<Way | null>(null);
  useEffect(() => {
    const look = () => {
      if (matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone) return setWay("done");
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
      setWay(window.installOffer ? "tap" : ios ? "ios" : "menu");
    };
    const done = () => { window.installOffer = null; setWay("done"); };
    look();
    addEventListener("installoffer", look); addEventListener("appinstalled", done);
    return () => { removeEventListener("installoffer", look); removeEventListener("appinstalled", done); };
  }, []);
  const install = async () => {
    const offer = window.installOffer;
    if (!offer) return;
    window.installOffer = null; // an offer only works once
    await offer.prompt();
    setWay((await offer.userChoice).outcome === "accepted" ? "done" : "menu");
  };
  return { way, install };
}

/** The full panel, on the profile page. */
export function InstallApp({ saved }: { saved: boolean }) {
  const { way, install } = useInstall();
  if (!way) return null;
  return <section className="panel" id="app"><h2>{way === "done" ? "Saved as an app" : "Save as an app"}</h2>
    {way === "done" ? <p>Open {BRAND} from your home screen any time.</p> : <><p>Put {BRAND} on your home screen and open it with one tap.</p>
      {way !== "tap" && !saved && <p className="notice good">First, <a href="#save">save your inbox to an email</a>. The app may open without your inbox, and that&apos;s how you get it back.</p>}
      {way === "tap" ? <button className="btn" onClick={install}>Save as an app</button>
        : way === "ios" ? <ol className="steps"><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Choose &ldquo;Add to Home Screen&rdquo;, then Add.</li></ol>
        : <ol className="steps"><li>Open this page in Chrome, not inside WhatsApp or Instagram.</li><li>Open the browser&apos;s menu.</li><li>Choose &ldquo;Add to home screen&rdquo; or &ldquo;Install&rdquo;.</li></ol>}</>}</section>;
}
/** The short version, under the share link. */
export function InstallBar() {
  const { way, install } = useInstall();
  if (!way || way === "done") return null;
  const text = <><b>Save {BRAND} as an app</b><span>Open it from your home screen with one tap.</span></>;
  return way === "tap" ? <button className="savebar" onClick={install}>{text}</button> : <Link className="savebar" href="/profile#app">{text}</Link>;
}
