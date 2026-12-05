import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex-1 bg-[#070617] text-white flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full rounded-3xl border border-white/10 bg-[#120F31]/80 p-8 text-center">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 text-[#A78BFA]">
          <Home className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78BFA]">
          404
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[#A5A3C7]">
          The requested page does not exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl nexora-btn-primary px-5 py-2.5 text-sm font-semibold text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition"
          >
            Browse Shop
          </Link>
          <Link
            href="/comparatif"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-sm font-semibold text-[#C4B5FD] transition"
          >
            Compare Plans
          </Link>
        </div>
      </div>
    </main>
  );
}
