import type { Viewport } from "next";
import Shell from "@/components/layout/Shell";

export const viewport: Viewport = { themeColor: "#FBF7F2" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}
