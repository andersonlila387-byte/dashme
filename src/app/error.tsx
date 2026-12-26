"use client";
export default function Failed({ reset }: { error: Error; reset: () => void }) {
  return <main id="main" className="narrow"><h1>Something went wrong</h1><p className="lead">That&apos;s on our side. Try again in a moment.</p><button className="btn" onClick={reset}>Try again</button></main>;
}
