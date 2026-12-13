import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Unibox",
    template: "%s · Unibox",
  },
  description: "Unibox · 个人 3D 打印接单撮合平台，自选接单者、公开队列、上传模型打印",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className="font-sans">
      <body className="min-h-svh bg-[var(--paper)] font-sans text-[var(--ink)] antialiased">
        {children}
      </body>
    </html>
  );
}
