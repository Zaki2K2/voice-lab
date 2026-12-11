"use client";
import { useState } from "react";
import { useT } from "@/lib/state";
import { TERMS } from "@/lab/glossary";

export default function Glossary() {
  const T = useT();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = TERMS.filter(([name, en, ur, ex]) => !query || (name + en + ur + ex).toLowerCase().includes(query));
  return (
    <div className="bento-page">
      <header className="hero">
        <h1>{T("Glossary", "Lughat (Glossary)")}</h1>
        <p>{T("Every new word in the lessons, in simple English and Roman Urdu.", "Lessons ke har naye lafz ka matlab, saade English aur Roman Urdu mein.")}</p>
        <input type="search" aria-label={T("Search glossary", "Glossary mein talash karein")} placeholder={T("Search", "Talash karein")} value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="bento-grid">
        {shown.map(([name, en, ur, ex]) => (
          <div className="card" key={name}>
            <b>{name}</b>
            <p>{T(en, ur)}</p>
            <div className="caption">{T("Example: ", "Misaal: ")}{ex}</div>
          </div>
        ))}
      </div>
      {shown.length === 0 && <div className="box info">{T("Nothing found.", "Kuch nahi mila.")}</div>}
    </div>
  );
}
