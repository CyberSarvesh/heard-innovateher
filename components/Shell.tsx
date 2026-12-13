"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Sun, CalendarDays, Sparkles, FileText, MoreHorizontal, MessageSquareHeart } from "lucide-react";
import { useEffect, useState } from "react";
import Onboarding from "./Onboarding";
import Tour from "./Tour";
import DemoNotice from "./DemoNotice";
import { getLang, tr, type Key, type Lang } from "@/lib/i18n";

const tabs: { href: string; label: string; key: Key; icon: typeof Sun }[] = [
  { href: "/app", label: "Today", key: "nav.today", icon: Sun },
  { href: "/app/timeline", label: "Timeline", key: "nav.timeline", icon: CalendarDays },
  { href: "/app/insights", label: "Insights", key: "nav.insights", icon: Sparkles },
  { href: "/app/brief", label: "Brief", key: "nav.brief", icon: FileText },
  { href: "/app/advocate", label: "Advocate", key: "nav.advocate", icon: MessageSquareHeart },
  { href: "/app/settings", label: "More", key: "nav.more", icon: MoreHorizontal },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(true);
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get("demo") === "1";
    setOnboarded(demo || localStorage.getItem("heard.onboarded") === "1");
    const l = getLang(); setLang(l); document.documentElement.lang = l;
    setReady(true);
  }, []);
  if (!ready) return null;
  if (!onboarded) return <Onboarding onDone={() => setOnboarded(true)} />;
  return (
    <div className="min-h-screen md:pl-60">
      <a href="#main" className="sr-only z-30 rounded-full bg-primary px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <nav aria-label="Main" className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t border-line bg-surface/95 px-1 py-2 backdrop-blur md:inset-y-0 md:right-auto md:w-60 md:flex-col md:justify-start md:gap-1 md:border-r md:border-t-0 md:p-5">
        <Link href="/" className="mb-6 hidden px-3 font-display text-3xl md:block">Heard<span className="text-accent">.</span></Link>
        {tabs.map(({ href, key, icon: Icon }) => {
          const active = path === href;
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-0.5 py-1.5 text-[11px] sm:text-xs md:flex-none md:flex-row md:gap-3 md:px-4 md:py-2.5 md:text-[15px] ${active ? "bg-primary/10 text-primary" : "text-muted hover:text-ink"}`}>
              <Icon size={20} strokeWidth={1.5} aria-hidden /> {tr(key, lang)}
            </Link>
          );
        })}
      </nav>
      <motion.main id="main" tabIndex={-1} key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-4xl px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12">
        {["/app", "/app/insights", "/app/brief", "/app/appointment"].includes(path) && <DemoNotice />}
        {children}
      </motion.main>
      <Tour />
    </div>
  );
}
