import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md p-10 text-center">
      <p className="text-sm font-semibold text-ama-ink">404</p>
      <h1 className="mt-1 text-xl font-bold text-navy">This page doesn&apos;t exist</h1>
      <Link href="/" className="btn-primary mt-5">Back to overview</Link>
    </div>
  );
}
