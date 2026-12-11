import type { Metadata } from "next";

export const metadata: Metadata = { title: "Doctor brief | Heard" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
