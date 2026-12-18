import type { Metadata } from "next";
import SiteNav from "@/components/site-nav";
import SmoothScroll from "@/components/motion/smooth-scroll";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Horizon — LEGO CREATOR",
    template: "%s · LEGO CREATOR",
  },
  description:
    "Horizon 的个人接单网站：Web Development、UI/UX Design、3D Modeling、Creative Coding 与技术咨询。一个由积木搭建的创意世界。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-svh bg-[var(--paper)] text-[var(--ink)] antialiased">
        <SiteNav />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
