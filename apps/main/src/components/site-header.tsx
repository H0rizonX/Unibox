"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/site";
import { useToast } from "@/components/toast-provider";

export default function SiteHeader() {
  const pathname = usePathname();
  const toast = useToast();

  return (
    <header className="topbar">
      <Link className="logo" href="/">
        <span className="cube" />
        Print3D
      </Link>
      <nav>
        {NAV_ITEMS.map((item) => (
          <Link
            className={pathname === item.href ? "active" : undefined}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="actions">
        <button className="plain" onClick={() => toast("搜索功能将在正式版接入")} type="button">
          ⌕
        </button>
        <button className="pill dark" onClick={() => toast("登录 / 注册页面原型")} type="button">
          登录 / 注册
        </button>
      </div>
    </header>
  );
}
