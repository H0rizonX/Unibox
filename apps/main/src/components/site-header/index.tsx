import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface SiteHeaderProps {
  active?: "home" | "queue";
}

const navItems = [
  { label: "首页", href: "/", key: "home" },
  { label: "接单者", href: "/#takers", key: "takers" },
  { label: "公开队列", href: "/queue", key: "queue" },
  { label: "怎么玩", href: "/#how", key: "how" },
];

const SiteHeader = ({ active = "home" }: SiteHeaderProps) => (
  <header className="sticky top-0 z-50 border-b border-[var(--rule)] bg-[var(--paper)]/95 backdrop-blur-sm">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
      <Link className="flex items-baseline gap-3" href="/">
        <svg
          aria-hidden="true"
          className="translate-y-0.5 size-4 shrink-0 text-[var(--ink)]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          viewBox="0 0 16 16"
        >
          <path d="M8 1.5 14 5v6L8 14.5 2 11V5L8 1.5Z" />
          <path d="M2 5l6 3.5L14 5M8 8.5v6" />
        </svg>
        <span className="font-serif text-lg tracking-[0.16em]">UNIBOX</span>
        <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)] sm:inline">
          3d print match
        </span>
      </Link>

      <nav className="hidden items-center gap-9 md:flex">
        {navItems.map((item) => {
          const isActive = item.key === active;
          return (
            <Link
              className={`editorial-link py-2 text-[13px] ${
                isActive ? "text-[var(--ink)]" : "text-[var(--ink-3)] hover:text-[var(--ink)]"
              }`}
              href={item.href}
              key={item.key}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-6">
        <input className="sr-only" id="theme-toggle" type="checkbox" />
        <label
          className="theme-switch cursor-pointer font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
          htmlFor="theme-toggle"
        >
          <span className="theme-day">night</span>
          <span className="theme-night">day</span>
        </label>
        <Link
          className="editorial-link hidden items-center gap-1.5 pb-0.5 text-[13px] text-[var(--ink)] sm:inline-flex"
          href="/queue"
        >
          开始找人打印
          <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  </header>
);

export default SiteHeader;
