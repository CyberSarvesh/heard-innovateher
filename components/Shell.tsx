"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Sun, CalendarDays, Sparkles, FileText, MoreHorizontal, MessageSquareHeart } from "lucide-react";
import { useEffect, useState } from "react";
import Onboarding from "./Onboarding";
import Tour from "./Tour";

const tabs = [
  { href: "/app", label: "Today", icon: Sun },
  { href: "/app/timeline", label: "Timeline", icon: CalendarDays },
  { href: "/app/insights", label: "Insights", icon: Sparkles },
  { href: "/app/brief", label: "Brief", icon: FileText },
  { href: "/app/advocate", label: "Advocate", icon: MessageSquareHeart },
  { href: "/app/settings", label: "More", icon: MoreHorizontal },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(true);
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get("demo") === "1";
    setOnboarded(demo || localStorage.getItem("heard.onboarded") === "1");
    document.documentElement.dataset.theme = localStorage.getItem("heard.theme") ?? "light";
    setReady(true);
  }, []);
  if (!ready) return null;
  if (!onboarded) return <Onboarding onDone={() => setOnboarded(true)} />;
  return (
    <div className="min-h-screen md:pl-60">
      <a href="#main" className="sr-only z-30 rounded-full bg-primary px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <nav aria-label="Main" className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t border-line bg-surface/95 px-2 py-2 backdrop-blur md:inset-y-0 md:right-auto md:w-60 md:flex-col md:justify-start md:gap-1 md:border-r md:border-t-0 md:p-5">
        <Link href="/" className="mb-6 hidden px-3 font-display text-3xl md:block">Heard<span className="text-accent">.</span></Link>
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-xs md:flex-row md:gap-3 md:px-4 md:py-2.5 md:text-[15px] ${active ? "bg-primary/10 text-primary" : "text-muted hover:text-ink"}`}>
              <Icon size={20} strokeWidth={1.5} aria-hidden /> {label}
            </Link>
          );
        })}
      </nav>
      <motion.main id="main" tabIndex={-1} key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-4xl px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12">
        {children}
      </motion.main>
      <Tour />
    </div>
  );
}
