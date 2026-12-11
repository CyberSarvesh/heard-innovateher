import type { Metadata } from "next";

export const metadata: Metadata = { title: "Timeline | Heard" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
