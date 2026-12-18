import Link from "next/link";

const LINKS = [
  { label: "Services", href: "#services" },
  { label: "Queue", href: "#orders" },
  { label: "Work", href: "#work" },
  { label: "Playground", href: "#playground" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-black/8 bg-white">
      <div className="lc-container py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="lc-eyebrow">LEGO CREATOR</p>
            <p className="lc-h2 mt-4">Built brick by brick.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            {LINKS.map((link) => (
              <Link
                className="text-sm text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="lc-hairline my-10" />

        <div className="flex flex-col gap-3 text-sm text-[var(--ink-2)] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Horizon. Independent creative developer.</p>
          <p className="flex items-center gap-2">
            <span className="lc-demo">DEMO</span>
            队列与接单状态为演示数据，接单流程可正常使用。
          </p>
        </div>
      </div>
    </footer>
  );
}
