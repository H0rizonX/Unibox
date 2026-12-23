import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import ToastProvider from "@/components/toast-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Print3D — 让创意成为现实",
    template: "%s · Print3D",
  },
  description:
    "从灵感草图到精细成品。提供专业的 3D 建模与打印服务，让每一个好想法，都有被实现的可能。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <body>
        <ToastProvider>
          <SiteHeader />
          <main className="wrap">{children}</main>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
