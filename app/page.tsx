"use client";
import Link from "next/link";
import { Table } from "@/components/ui";
import { useT } from "@/lib/state";

const LABS = [
  ["A01", "System map", "/a01"],
  ["A02", "Sampling and Nyquist", "/a02"],
  ["A03", "PCM and frame maths", "/a03"],
  ["A04", "mu-law", "/a04"],
  ["A05", "Loudness", "/a05"],
  ["A06", "Resampling", "/a06"],
];

export default function Home() {
  const T = useT();
  return (
    <div>
      <h1>{T("Voice Lab: learn step by step", "Voice Lab: qadamba qadam seekhein")}</h1>
      <p>
        {T(
          "Each lab is a small lesson. You press Next, try things with sliders, hear the sound, and answer a short quiz.",
          "Har lab ek chhota sabaq hai. Aap Next dabate hain, sliders se tajurba karte hain, awaaz sunte hain, aur chhota quiz hal karte hain.",
        )}
      </p>
      <div className="box info">
        <b>{T("Start here:", "Yahan se shuru karein:")}</b>{" "}
        {T(
          "1) Record your voice on the Setup page (2 minutes). 2) Open A01 System map. 3) Then A02, A03, A04, A05, A06. Use the Glossary in the menu when you meet a new word.",
          "1) Setup page par apni awaaz record karein (2 minute). 2) A01 System map kholein. 3) Phir A02, A03, A04, A05, A06. Koi naya lafz aaye to menu mein Glossary dekhein.",
        )}
      </div>
      <Table
        head={["Lab", T("Name", "Naam"), ""]}
        rows={LABS.map(([lab, name, href]) => [lab, name, <Link key={lab} href={href}>{T("Open", "Kholein")} →</Link>])}
      />
      <p className="caption">
        {T(
          "No recording yet? Every lesson works with a generated sound, so you can start right away.",
          "Abhi recording nahi hai? Har lesson banayi hui awaaz ke saath bhi chalta hai, is liye aap foran shuru kar sakte hain.",
        )}
      </p>
    </div>
  );
}
