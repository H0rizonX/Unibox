import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "模型打印",
};

export default function PrintLayout({ children }: LayoutProps<"/print">) {
  return children;
}
