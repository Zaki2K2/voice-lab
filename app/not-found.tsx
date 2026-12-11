"use client";
import Link from "next/link";
import { Icon } from "@/components/ds";
import { useT } from "@/lib/state";

export default function NotFound() {
  const T = useT();
  return (
    <section className="hero">
      <h1>{T("Page not found", "Page nahi mila")}</h1>
      <p>{T("Find your next lesson or return to your progress from the homepage.", "Agla sabaq dhoondein ya homepage se apni progress par wapas jayein.")}</p>
      <Link className="btn primary" href="/">
        <Icon name="home" /> {T("Back to Voice Lab", "Voice Lab par wapas")}
      </Link>
    </section>
  );
}
