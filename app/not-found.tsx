import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <p className="font-display text-3xl">Heard<span className="text-accent">.</span></p>
      <h1 className="mt-6 text-4xl">That page is not here</h1>
      <p className="mt-3 text-muted">Your logs are safe on this device.</p>
      <Link className="btn mt-6 self-start" href="/app">Go to Today</Link>
    </main>
  );
}
