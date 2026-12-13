"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Dialog, Icon, IconButton, Kbd, Progress, ProgressRing, Toasts, type IconName } from "@/components/ds";
import { Palette } from "@/features/search/Palette";
import { dueCount, type Card } from "@/features/review/schedule";
import { WorkbookNavigation } from "@/features/workbook/navigation";
import { STAGE_B } from "@/content/stage-b";
import { lessonsOf } from "@/content";
import { COURSE, useCourseProgress, useLabProgress, useLang, useStore, useT } from "@/lib/state";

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

const stageALessons = lessonsOf("A");

function Link1({ href, icon, children, path }: { href: string; icon: IconName; children: ReactNode; path: string }) {
  return (
    <Link href={href} className="navlink" aria-current={path === href ? "page" : undefined}>
      <Icon name={icon} /><span className="txt">{children}</span>
    </Link>
  );
}

function LabLink({ c, path }: { c: (typeof COURSE)[number]; path: string }) {
  const T = useT();
  const p = useLabProgress(c.id);
  const status = p.state === "done" ? T("Completed", "Mukammal") : p.state === "doing" ? T("In progress", "Jari hai") : T("Not started", "Shuru nahi hua");
  return (
    <Link href={`/${c.id}`} className="navlink" aria-current={path === `/${c.id}` ? "page" : undefined}>
      <ProgressRing fraction={p.fraction} size={36} label={`${c.code} ${status}`} done={p.state === "done"} />
      <span className="txt">
        {c.code} {c.name}
        <span className="sub">{p.state === "done" ? <Icon name="check" /> : null} {status} · {p.done}/{p.total}</span>
      </span>
    </Link>
  );
}

const SHORTCUTS: [string[], string, string][] = [
  [["←"], "Previous step", "Pichla qadam"],
  [["→"], "Next step", "Agla qadam"],
  [["1", "2", "3"], "Choose a quiz answer", "Quiz ka jawab chunein"],
  [["Enter"], "Check answer / next question", "Jawab check karein / agla sawal"],
  [["g", "h"], "Go to Home", "Home par jayein"],
  [["?"], "Show this list", "Ye list dikhayein"],
  [["Ctrl", "K"], "Search", "Talash"],
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const T = useT();
  const { lang, setLang } = useLang();
  const { theme, setTheme, resetProgress, toast } = useStore();
  const course = useCourseProgress();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [search, setSearch] = useState(false);
  useEffect(() => { document.documentElement.lang = lang === "ur" ? "ur-Latn" : "en"; }, [lang]);
  const { vals } = useStore();
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), [vals]);
  const due = now ? dueCount((vals["review_cards"] as Card[] | undefined) ?? [], now) : 0;

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    let g = 0;
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "?") { setHelp(true); return; }
      if (e.key === "g") { g = Date.now(); return; }
      if (e.key === "h" && Date.now() - g < 1200) { g = 0; router.push("/"); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [router]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const toggleMenu = () => (window.matchMedia("(max-width: 900px)").matches ? setOpen((o) => !o) : setCollapsed((c) => !c));
  const pct = Math.round(course.fraction * 100);

  return (
    <>
      <a className="skip" href="#main">{T("Skip to content", "Content par jayein")}</a>
      <header className="topbar">
        <IconButton icon="menu" label={T("Toggle the menu", "Menu kholein / band karein")} onClick={toggleMenu} aria-expanded={open || !collapsed} aria-controls="sidenav" />
        <Link href="/" className="brand"><Icon name="mic" /> Voice Lab</Link>
        <span className="grow" />
        <div className="top-progress" title={T("Course progress", "Course ki progress")}>
          <span className="caption">{T("Course progress", "Course ki progress")} {pct}%</span>
          <Progress value={pct} max={100} label={T("Course progress", "Course ki progress")} />
        </div>
        <div className="seg" role="group" aria-label="Language / Zabaan">
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
          <button type="button" aria-pressed={lang === "ur"} onClick={() => setLang("ur")}>Roman Urdu</button>
        </div>
        <IconButton icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? T("Switch to light theme", "Light theme lagayein") : T("Switch to dark theme", "Dark theme lagayein")} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />
        <Link href="/review" className="iconbtn" aria-label={`${T("Review", "Review")}: ${due} ${T("due today", "aaj due")}`} title={`${T("Review", "Review")}: ${due} ${T("due today", "aaj due")}`}><Icon name="spark" />{due > 0 && <span className="badge accent dot">{due}</span>}</Link>
        <IconButton icon="search" label={T("Search (Ctrl+K)", "Talash (Ctrl+K)")} onClick={() => setSearch(true)} />
        <span className="kbd-btn"><IconButton icon="keyboard" label={T("Keyboard shortcuts (?)", "Keyboard shortcuts (?)")} onClick={() => setHelp(true)} /></span>
      </header>
      <div className={`layout ${collapsed ? "collapsed" : ""}`} style={collapsed ? ({ ["--side-offset" as string]: "0px" }) : undefined}>
        <div className={`scrim ${open ? "open" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />
        <aside className={`side ${open ? "open" : ""}`} id="sidenav" aria-label="Course map">
          <nav>
            <Link1 href="/" icon="home" path={path}>Home</Link1>
            <Link1 href="/setup" icon="mic" path={path}>Setup / Recording</Link1>
            <Link1 href="/glossary" icon="book" path={path}>Glossary</Link1>
            <Link1 href="/numbers" icon="target" path={path}>{T("Key numbers", "Ahem numbers")}</Link1>
            <Link1 href="/formulas" icon="book" path={path}>{T("Formulas", "Formule")}</Link1>
            <Link1 href="/review" icon="spark" path={path}>{T("Review", "Review")}</Link1>
            <details className="stage-nav" open={path === "/lessons" || /^\/(?:lessons\/A|a0[1-6]$)/.test(path) || undefined}>
              <summary>Stage A</summary>
              <Link1 href="/lessons" icon="list" path={path}>{T("Stage A course map", "Stage A ka naqsha")}</Link1>
              {stageALessons.map(({ id, title, source }) => {
                const interactive = COURSE.find((lesson) => lesson.code === id);
                return interactive ? (
                  <LabLink key={id} c={interactive} path={path} />
                ) : (
                  <Link1 key={id} href={`/lessons/${id}`} icon="book" path={path}>
                    <span lang="en">{source === "youtube" ? title : `${id} ${title}`}</span>
                  </Link1>
                );
              })}
            </details>
            <details className="stage-nav" open={path.startsWith("/stage-b") || undefined}>
              <summary>Stage B</summary>
              <Link1 href="/stage-b" icon="list" path={path}>{T("Stage B course map", "Stage B ka naqsha")}</Link1>
              {STAGE_B.map(({ id, title }) => (
                <Link1 key={id} href={`/stage-b/${id}`} icon="book" path={path}>
                  <span lang="en">{id.toUpperCase()} {title}</span>
                </Link1>
              ))}
            </details>
            <WorkbookNavigation />
          </nav>
          <p className="note">{path.startsWith("/labs") ? T("Local runner only works on your own computer.", "Local runner sirf aap ke apne computer par chalta hai.") : "Everything runs in your browser. Your recording never leaves your computer."}</p>
          <Button className="ghost" onClick={() => setConfirm(true)}><Icon name="reset" /> {T("Reset progress", "Progress reset karein")}</Button>
        </aside>
        <main className={`main ${/^\/a0\d/.test(path) ? "lessonpage" : ""}`} id="main" tabIndex={-1} lang={lang === "ur" ? "ur-Latn" : "en"}>
          <div className={`content page-in ${path.startsWith("/labs") || path.startsWith("/stage-b") ? "workbook-wide" : /^\/a0\d/.test(path) ? "wide" : "narrow"}`} key={path}>{children}</div>
        </main>
      </div>
      <Dialog open={help} onClose={() => setHelp(false)} title={T("Keyboard shortcuts", "Keyboard shortcuts")} actions={<Button kind="primary" onClick={() => setHelp(false)}>{T("Close", "Band karein")}</Button>}>
        <table className="kbd-table"><tbody>
          {SHORTCUTS.map(([keys, en, ur]) => (
            <tr key={en}><td>{keys.map((k, i) => <span key={k}>{i > 0 && " then "}<Kbd>{k}</Kbd> </span>)}</td><td>{T(en, ur)}</td></tr>
          ))}
        </tbody></table>
      </Dialog>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title={T("Reset all progress?", "Saari progress reset karein?")}
        actions={<>
          <Button onClick={() => setConfirm(false)}>{T("Cancel", "Radd karein")}</Button>
          <Button kind="danger" onClick={() => { resetProgress(); setConfirm(false); toast(T("Progress was reset.", "Progress reset ho gayi.")); router.push("/"); }}>{T("Yes, reset", "Haan, reset karein")}</Button>
        </>}>
        <p>{T("This clears your saved steps, quiz answers and slider values in this browser. Your language and theme stay.", "Ye is browser mein mehfooz qadam, quiz ke jawab aur slider ki values mita deta hai. Aap ki zabaan aur theme barqarar rehti hain.")}</p>
      </Dialog>
      <Palette open={search} onClose={() => setSearch(false)} />
      <Toasts />
    </>
  );
}
