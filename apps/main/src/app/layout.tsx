import type { Metadata } from "next";
import SiteNav from "@/components/site-nav";
import SmoothScroll from "@/components/motion/smooth-scroll";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Horizon · 3D 打印接单",
    template: "%s · Horizon 3D 打印",
  },
  description:
    "Horizon 的 3D 打印接单站：按图代打印、定制建模、树脂手办、外壳与替换件、小批量打样。一个由积木搭建的接单世界。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body className="min-h-svh bg-[var(--paper)] text-[var(--ink)] antialiased">
        <SiteNav />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
