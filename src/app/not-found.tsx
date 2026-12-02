import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page mode-dev grid place-content-center gap-6 text-center">
      <p className="eyebrow mono">404</p>
      <h1 className="h2">This frame was cut.</h1>
      <Link href="/" className="btn btn-main mx-auto">Back to home</Link>
    </main>
  );
}
