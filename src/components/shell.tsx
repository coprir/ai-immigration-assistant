"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, MessageSquareText, ShieldCheck, FileSearch,
  ListChecks, Scale, BookOpen, Settings, Sparkles,
} from "lucide-react";
import { Logo } from "./nav";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Assistant", icon: MessageSquareText },
  { href: "/eligibility", label: "Eligibility", icon: ShieldCheck },
  { href: "/documents", label: "Documents", icon: FileSearch },
  { href: "/checklist", label: "Checklist", icon: ListChecks },
  { href: "/lawyers", label: "Lawyers", icon: Scale },
  { href: "/knowledge", label: "Guides", icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-ink-950/60 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center border-b border-white/5 px-6">
          <Logo />
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-brand-500/20 to-mint-500/10 text-white ring-1 ring-brand-400/30"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/5 p-4">
          <div className="glass p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-mint-400" /> Free plan
            </div>
            <p className="mt-1 text-xs text-slate-400">5 AI questions/day. Upgrade for unlimited guidance.</p>
            <Link href="/pricing" className="btn-primary mt-3 w-full text-xs">Upgrade to Pro</Link>
          </div>
          <Link href="/dashboard" className="mt-3 flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-slate-400 hover:text-white">
            <Settings className="h-[18px] w-[18px]" /> Settings
          </Link>
        </div>
      </aside>

      <div className="flex-1 lg:pl-64">
        {/* mobile top bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/5 bg-ink-900/80 px-4 backdrop-blur-xl lg:hidden">
          <Logo />
          <nav className="flex gap-1">
            {NAV.slice(0, 5).map(({ href, icon: Icon }) => (
              <Link key={href} href={href} className={`rounded-lg p-2 ${pathname?.startsWith(href) ? "bg-brand-500/20 text-white" : "text-slate-400"}`}>
                <Icon className="h-5 w-5" />
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, badge }: { title: string; subtitle?: string; badge?: string }) {
  return (
    <div className="mb-8 animate-fade-up">
      {badge && <span className="chip mb-3">{badge}</span>}
      <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-sm text-slate-400">{subtitle}</p>}
    </div>
  );
}
