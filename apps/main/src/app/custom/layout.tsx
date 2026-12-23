import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "定制建模",
};

export default function CustomLayout({ children }: LayoutProps<"/custom">) {
  return children;
}
