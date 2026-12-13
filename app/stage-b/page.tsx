import Link from "next/link";
import { STAGE_B } from "@/content/stage-b";
import styles from "./stage-b.module.css";

export const metadata = { title: "Stage B · Voice Lab" };

export default function StageBPage() {
  return (
    <section className="bento-page" lang="en">
      <header className="hero">
        <p className={styles.label}>Stage B</p>
        <h1>Build a voice agent without a framework</h1>
        <p>Follow a phone call from webhook to speech recognition, model response, synthesis, and playback. Edit and run a Python lab in every lesson using simulated events and audio.</p>
        <div className={styles.actions}>
          <Link className="btn primary" href="/stage-b/b01">Start B01</Link>
          <Link className="btn" href="/stage-b/labs">Stage B workbook</Link>
          <Link className="btn" href="/stage-check/B">Stage B check practice</Link>
        </div>
      </header>
      <section className="card course-stage" aria-labelledby="stage-b-lessons">
      <h2 id="stage-b-lessons">Stage B lessons</h2>
      <ul className="maplist">
        {STAGE_B.map((lesson) => (
          <li key={lesson.id}>
            <Link className="maprow" href={`/stage-b/${lesson.id}`}>
              <span className="mono id">{lesson.id.toUpperCase()}</span>
              <span className="ttl">{lesson.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      </section>
    </section>
  );
}
