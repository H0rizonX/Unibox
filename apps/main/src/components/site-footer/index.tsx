import Link from "next/link";

const LINKS = [
  { label: "接单范围", href: "#services" },
  { label: "当前队列", href: "#orders" },
  { label: "作品", href: "#work" },
  { label: "互动区", href: "#playground" },
  { label: "关于我", href: "#about" },
  { label: "联系我", href: "#contact" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-black/8 bg-white">
      <div className="lc-container py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="lc-eyebrow">HORIZON · 3D 打印接单</p>
            <p className="lc-h2 mt-4">一层一层，打出来的。</p>
          </div>
          <nav aria-label="页脚导航" className="flex flex-wrap gap-x-8 gap-y-3">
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
          <p>© {new Date().getFullYear()} Horizon · 建模、代打印、手办与外壳。</p>
          <p className="flex items-center gap-2">
            <span className="lc-demo">DEMO</span>
            队列与接单状态为演示数据，接单流程可正常使用。
          </p>
        </div>
      </div>
    </footer>
  );
}
