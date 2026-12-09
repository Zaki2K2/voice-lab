"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLang } from "@/lib/state";

export const PAGES = [
  { href: "/", name: "Home" },
  { href: "/setup", name: "Setup / Recording" },
  { href: "/glossary", name: "Glossary" },
  { href: "/a01", name: "A01 System map" },
  { href: "/a02", name: "A02 Sampling and Nyquist" },
  { href: "/a03", name: "A03 PCM and frame maths" },
  { href: "/a04", name: "A04 mu-law" },
  { href: "/a05", name: "A05 Loudness" },
  { href: "/a06", name: "A06 Resampling" },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { lang, setLang } = useLang();
  return (
    <div className="shell">
      <aside className="side">
        <h2>🎙 Voice Lab</h2>
        <div className="lang">
          <b>Language / Zabaan</b>
          <label><input type="radio" name="lang" checked={lang === "en"} onChange={() => setLang("en")} /> Simple English</label>
          <label><input type="radio" name="lang" checked={lang === "ur"} onChange={() => setLang("ur")} /> Roman Urdu</label>
        </div>
        <nav>
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} className={path === p.href ? "active" : ""}>{p.name}</Link>
          ))}
        </nav>
        <p className="small">Everything runs in your browser. Your recording never leaves your computer.</p>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
