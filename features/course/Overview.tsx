"use client";
import { useEffect, useState } from "react";
import { Button, Icon } from "@/components/ds";
import { CASCADE_LESSONS, EXTRAS, GROUPS, HOPS, ROAD_BACK, ROAD_BACK_APIS, TECH } from "@/content/architecture";
import type { Lesson } from "@/content/schema";
import { useT } from "@/lib/state";

type Flow = "all" | "sound" | "network" | "code";

/** Architecture overview: where this lesson sits on the system map, with a step-through of one word's journey. */
export function Overview({ lesson }: { lesson: Lesson }) {
  const T = useT();
  const [flow, setFlow] = useState<Flow>("all");
  const [step, setStep] = useState(-1); // -1 = not started, 0..9 = hops, 10 = road back
  const [play, setPlay] = useState(false);
  const [labels, setLabels] = useState(false);

  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => setStep((s) => { if (s >= 10) { setPlay(false); return s; } return s + 1; }), 1400);
    return () => clearInterval(t);
  }, [play]);

  const mine = new Set<number>(HOPS.filter((h) => h.lessons.includes(lesson.id)).map((h) => h.n));
  if (CASCADE_LESSONS.includes(lesson.id)) [8, 9, 10].forEach((n) => mine.add(n));
  const mineExtra = EXTRAS.filter((e) => e.lessons.includes(lesson.id));
  const isMap = lesson.id === "A01";
  const nums = lesson.keyNumbers.slice(0, 5);
  const cur = step >= 0 && step <= 9 ? HOPS[step] : null;
  const dim = (g: Flow) => flow !== "all" && flow !== g;

  const where = isMap ? T("This lesson is the whole map.", "Ye lesson poora naqsha hai.")
    : mine.size || mineExtra.length ? T("Highlighted: where this lesson sits on the map.", "Highlight: is lesson ki jagah naqshe par.")
    : T("Not tied to one hop. The map shows the path the rest of the course follows.", "Kisi ek hop se juda nahi. Naqsha wo raasta dikhata hai jis par baqi course chalta hai.");

  return (
    <div className="arch">
      <p className="arch-lead">{lesson.teaches ? lesson.teaches : <span className="caption">TODO(content): teaches</span>}</p>
      <p className="caption">{where}</p>

      <div className="arch-stats">
        {nums.length ? nums.map((k) => (
          <div className="stat" key={k.value}><span className="stat-l">{T("Key number", "Ahem number")}</span><b>{k.value}</b><span>{k.meaning}</span></div>
        )) : <div className="stat"><span className="stat-l">{T("Key numbers", "Ahem numbers")}</span><span>TODO(content): keyNumbers</span></div>}
        <div className="stat"><span className="stat-l">{T("Hops on the map", "Naqshe par hops")}</span><b>10</b><span>{T("from the caller's mouth to your code", "caller ke munh se aap ke code tak")}</span></div>
      </div>

      <div className="arch-panel">
        <div className="arch-bar" role="group" aria-label={T("Flow", "Flow")}>
          <span className="caption">{T("Flow", "Flow")}</span>
          {(["all", "sound", "network", "code"] as Flow[]).map((f) => (
            <button key={f} type="button" className={`chip-btn ${flow === f ? "on" : ""}`} aria-pressed={flow === f} onClick={() => setFlow(f)}>
              {f === "all" ? T("All", "Sab") : GROUPS[f].title.replace(/^Hops \d+–\d+: /, "")}
            </button>
          ))}
        </div>
        <div className="arch-bar" role="group" aria-label={T("Scenario", "Scenario")}>
          <span className="caption">{T("Scenario", "Scenario")}</span>
          <b>{T("Caller says \"Tuesday\"", "Caller \"Tuesday\" kehta hai")}</b>
          <Button onClick={() => { setPlay(false); setStep((s) => Math.max(-1, s - 1)); }} disabled={step < 0}><Icon name="back" /> {T("Back", "Peechay")}</Button>
          <Button kind="primary" onClick={() => { if (step >= 10) setStep(-1); setPlay((p) => !p); }}><Icon name={play ? "pause" : "play"} /> {play ? T("Pause", "Rukein") : T("Play", "Chalayein")}</Button>
          <Button onClick={() => { setPlay(false); setStep((s) => Math.min(10, s + 1)); }} disabled={step >= 10}>{T("Step", "Agla")} <Icon name="next" /></Button>
          <Button onClick={() => { setPlay(false); setStep(-1); }}><Icon name="reset" /> {T("Reset", "Reset")}</Button>
          <Button onClick={() => setLabels((v) => !v)} aria-pressed={labels} className={labels ? "sel" : ""}>{T("Show all labels", "Sab labels dikhayein")}</Button>
        </div>

        <div className="arch-cols">
          {(Object.keys(GROUPS) as ("sound" | "network" | "code")[]).map((g) => (
            <section key={g} className={`arch-group g-${g} ${dim(g) ? "dim" : ""}`} aria-label={GROUPS[g].title}>
              <h3>{GROUPS[g].title}</h3>
              <ol>
                {HOPS.filter((h) => h.group === g).map((h) => (
                  <li key={h.n} className={`${mine.has(h.n) ? "mine" : ""} ${cur?.n === h.n ? "now" : ""}`} aria-current={cur?.n === h.n ? "step" : undefined}>
                    <div className="hop-name"><span className="hop-n">{h.n}</span> {h.name}{mine.has(h.n) && <span className="hop-tag">{T("this lesson", "ye lesson")}</span>}{cur?.n === h.n && <span className="hop-tag now-tag">{T("Now", "Abhi")}</span>}</div>
                    {(labels || cur?.n === h.n) && <div className="hop-fmt">{T("Format on the arrow", "Arrow par format")}: <b>{h.format}</b></div>}
                    {mine.has(h.n) || cur?.n === h.n ? <div className="hop-what">{h.what}</div> : null}
                    {labels && <div className="hop-api"><b>{T("APIs", "APIs")}:</b> {h.apis.join(" · ")}{h.similar.length > 0 && <><br /><b>{T("Similar", "Milte julte")}:</b> {h.similar.join(" · ")}</>}</div>}
                    {EXTRAS.filter((e) => e.after === h.n).map((e) => (
                      <div key={e.id} className={`hop-extra ${mineExtra.includes(e) ? "mine" : ""}`}><b>{e.name}</b> {e.what}{mineExtra.includes(e) && <span className="hop-tag">{T("this lesson", "ye lesson")}</span>}</div>
                    ))}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <div className={`arch-back ${step === 10 ? "now" : ""}`}><b>{T("Road back", "Wapsi ka raasta")}:</b> {ROAD_BACK}{labels && <><br /><b>{T("APIs", "APIs")}:</b> {ROAD_BACK_APIS.join(" · ")}</>}</div>
        <p className="caption" role="status" aria-live="polite">
          {cur ? `${cur.n}. ${cur.name}. ${T("Format", "Format")}: ${cur.format}` : step === 10 ? T("The reply travels back to the caller.", "Jawab caller tak wapas jata hai.") : T("Press Step or Play to follow the word \"Tuesday\" through the hops.", "Lafz \"Tuesday\" ko hops se guzarte dekhne ke liye Step ya Play dabayein.")}
        </p>
      </div>

      <details className="arch-table">
        <summary>{T("APIs needed for each hop, and similar options", "Har hop ke liye zaroori APIs aur milte julte options")}</summary>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={T("APIs and similar options per hop", "Har hop ke APIs aur milte julte options")}>
          <table>
            <thead><tr><th scope="col">{T("Hop", "Hop")}</th><th scope="col">{T("APIs / tools the notes name", "Notes mein diye gaye APIs / tools")}</th><th scope="col">{T("Similar options", "Milte julte options")}</th></tr></thead>
            <tbody>
              {HOPS.map((h) => (
                <tr key={h.n} className={mine.has(h.n) ? "mine" : ""}>
                  <th scope="row">{h.n}. {h.name}</th>
                  <td>{h.apis.map((a) => <div key={a}>{a}</div>)}</td>
                  <td>{h.similar.length ? h.similar.map((a) => <div key={a}>{a}</div>) : "—"}</td>
                </tr>
              ))}
              <tr><th scope="row">{T("Road back", "Wapsi")}</th><td>{ROAD_BACK_APIS.map((a) => <div key={a}>{a}</div>)}</td><td>—</td></tr>
            </tbody>
          </table>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={T("Who provides what, and what you do", "Kaun kya deta hai, aur aap ka kaam")}>
          <table>
            <thead><tr><th scope="col">{T("Technology", "Technology")}</th><th scope="col">{T("Already provided by", "Pehle se kaun deta hai")}</th><th scope="col">{T("What you need to do", "Aap ko kya karna hai")}</th></tr></thead>
            <tbody>{TECH.map((r) => <tr key={r.tech}><th scope="row">{r.tech}</th><td>{r.provided}</td><td>{r.todo}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="caption">{T("Model and provider names are from the study notes (spring 2025); check current options before choosing.", "Model aur provider ke naam study notes se hain (spring 2025); chunne se pehle mojooda options check karein.")}</p>
      </details>

      <div className="arch-how">
        <h3>{T("How to read this", "Ise kaise parhein")}</h3>
        <p>{T("Each box is a hop on the path of one spoken word. The format on each arrow is what the word looks like at that point. Every arrow is a seam where two programs must agree on the encoding and the sample rate.", "Har box ek hop hai. Har arrow par format wo hai jo us jagah lafz ki shakal hai. Har arrow ek seam hai jahan do programs ko encoding aur sample rate par mutafiq hona hota hai.")}</p>
        <dl>
          <dt>{T("Highlighted box", "Highlight box")}</dt><dd>{T("the hop this lesson teaches", "wo hop jo ye lesson sikhata hai")}</dd>
          <dt>{T("Flow", "Flow")}</dt><dd>{T("fades the other groups of hops", "baqi hops ke groups ko dhundla karta hai")}</dd>
          <dt>{T("Scenario", "Scenario")}</dt><dd>{T("steps the word \"Tuesday\" through every hop and back", "lafz \"Tuesday\" ko har hop se guzar kar wapas laata hai")}</dd>
        </dl>
      </div>
    </div>
  );
}
