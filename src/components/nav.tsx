import Link from "next/link";
import { Compass } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-mint-500 shadow-glow">
        <Compass className="h-5 w-5 text-white" />
      </span>
      <span className="text-lg font-bold tracking-tight text-white">
        Visa<span className="gradient-text">Pilot</span>
      </span>
    </Link>
  );
}

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-ink-900/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          <Link href="/#features" className="transition hover:text-white">Features</Link>
          <Link href="/knowledge" className="transition hover:text-white">Guides</Link>
          <Link href="/lawyers" className="transition hover:text-white">Lawyers</Link>
          <Link href="/pricing" className="transition hover:text-white">Pricing</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
          <Link href="/dashboard" className="btn-primary">Get started</Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-slate-400">
            The AI immigration co-pilot. Cyprus today — EU, UK, UAE, Canada and US next.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Product</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/chat" className="hover:text-white">AI Assistant</Link></li>
            <li><Link href="/eligibility" className="hover:text-white">Eligibility Checker</Link></li>
            <li><Link href="/documents" className="hover:text-white">Document Analyzer</Link></li>
            <li><Link href="/checklist" className="hover:text-white">Smart Checklists</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Resources</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/knowledge" className="hover:text-white">Knowledge base</Link></li>
            <li><Link href="/lawyers" className="hover:text-white">Lawyer marketplace</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Legal</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>Privacy (GDPR)</li>
            <li>Terms of service</li>
            <li>Data processing</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-6 text-center text-xs text-slate-500">
        © 2026 VisaPilot. General guidance, not legal advice.
      </div>
    </footer>
  );
}
