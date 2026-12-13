"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Badge, Icon, ProgressRing } from "@/components/ds";
import { STAGE_B } from "@/content/stage-b";
import {
  COURSE,
  useCourseProgress,
  useLabProgress,
  useRecording,
  useT,
} from "@/lib/state";
import styles from "./home.module.css";

const WAVEFORM = [
  9, 15, 11, 23, 36, 50, 28, 18, 35, 63, 83, 57, 32, 46, 67, 100, 78, 42, 25,
  47, 65, 40, 19, 30, 43, 24, 13, 18, 10,
];

const subscribeToBrowser = () => () => {};
const browserReady = () => true;
const serverReady = () => false;

function LabCard({ c }: { c: (typeof COURSE)[number] }) {
  const T = useT();
  const p = useLabProgress(c.id);
  return (
    <Link href={`/${c.id}`} className={styles.lab}>
      <span className={styles.labTop}>
        <span className={styles.label}>{c.code}</span>
        <ProgressRing
          size={40}
          fraction={p.fraction}
          label={c.code}
          done={p.state === "done"}
        />
      </span>
      <span className={styles.labName}>{c.name}</span>
      <span className={styles.labStatus}>
        {p.state === "done" ? (
          <Badge kind="ok" icon="check">
            {T("Done", "Mukammal")}
          </Badge>
        ) : p.state === "doing" ? (
          <Badge kind="accent" icon="play">
            {T("In progress", "Jari hai")}
          </Badge>
        ) : (
          <Badge icon="circle">{T("Not started", "Shuru nahi hua")}</Badge>
        )}
        <span className={styles.step}>
          {T("Step", "Qadam")} {p.done} {T("of", "/")} {p.total}
        </span>
      </span>
      <span className={styles.open}>
        {T("Open", "Kholein")} <Icon name="next" />
      </span>
    </Link>
  );
}

export default function Home() {
  const T = useT();
  const course = useCourseProgress();
  const { rec } = useRecording();
  const ready = useSyncExternalStore(
    subscribeToBrowser,
    browserReady,
    serverReady,
  );
  const micOk = ready
    ? !!navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== "undefined"
    : null;
  const audioOk = ready
    ? typeof AudioContext !== "undefined" &&
      typeof OfflineAudioContext !== "undefined"
    : null;
  const last = COURSE.find((c) => c.id === course.last?.id);
  const percent = Math.round(course.fraction * 100);
  const checks = [
    { label: T("Web Audio", "Web Audio"), ok: audioOk },
    { label: T("Microphone recording", "Microphone recording"), ok: micOk },
    { label: "test_call · 16 kHz", ok: !!rec.test16k },
    { label: "voice_8k · 8 kHz", ok: !!rec.voice8k },
  ];
  return (
    <div className={styles.home}>
      <div className={styles.overview}>
        <header className={styles.hero}>
          <h1>
            {T(
              "Voice Lab: learn step by step",
              "Voice Lab: qadam ba qadam seekhein",
            )}
          </h1>
          <p>
            {T(
              "Explore digital audio through hands-on labs. Adjust a slider, listen to what changes, and check what you learned with a short quiz.",
              "Hands-on labs mein digital audio seekhein. Slider badlein, awaaz ka farq sunein, aur chhota quiz hal karein.",
            )}
          </p>
          <Link className={styles.primary} href={last ? `/${last.id}` : "/a01"}>
            <Icon name="play" />
            {last
              ? `${T("Continue where you left off", "Jahan chhora tha wahin se jari rakhein")}: ${last.code} ${last.name}`
              : T("Start A01 System map", "A01 System map shuru karein")}
          </Link>
          <div className={styles.waveform} aria-hidden="true">
            {WAVEFORM.map((height, index) => (
              <span key={index} style={{ height: `${height}%` }} />
            ))}
          </div>
          <div className={styles.courseProgress}>
            <label htmlFor="home-progress">
              {T("Course progress", "Course ki peshraft")}
            </label>
            <span aria-hidden="true">{percent}%</span>
            <progress id="home-progress" value={course.fraction} max={1} />
          </div>
        </header>
        <section className={styles.setup} aria-labelledby="home-recording">
          <span className={styles.setupIcon} aria-hidden="true">
            <Icon name="mic" />
          </span>
          <h2 id="home-recording">
            {T("Setup / Recording", "Setup / Recording")}
          </h2>
          <ul className={styles.checklist}>
            {checks.map(({ label, ok }) => (
              <li key={label}>
                <span>{label}</span>
                <span
                  className={styles.indicator}
                  data-status={ok === null ? "pending" : ok ? "ready" : "off"}
                >
                  {ok === null
                    ? T("Checking", "Jaanch jari")
                    : ok
                      ? "OK"
                      : T("No", "Nahi")}
                </span>
              </li>
            ))}
          </ul>
          <Link className={styles.secondary} href="/setup">
            {T("Open setup", "Setup kholein")} <Icon name="next" />
          </Link>
        </section>
      </div>
      <aside className={styles.note}>
        <Icon name="info" />
        <p>
          {T(
            "Start with A01 and work through the labs in order. You can record your voice in Setup or use the built-in sounds. The Glossary is in the menu.",
            "A01 se shuru karein aur labs tarteeb se karein. Setup mein apni awaaz record karein ya built-in sounds istemal karein. Glossary menu mein hai.",
          )}
        </p>
      </aside>
      <section aria-labelledby="home-lessons">
        <h2 id="home-lessons">{T("Stage A lessons", "Stage A ke sabaq")}</h2>
        <div className={styles.lessonGrid}>
          {COURSE.map((c) => (
            <LabCard key={c.id} c={c} />
          ))}
        </div>
      </section>
      <section aria-labelledby="home-stage-b">
        <h2 id="home-stage-b">{T("Stage B lessons", "Stage B ke sabaq")}</h2>
        <p>{T("Build a voice agent without a framework. Try a Python lab in each lesson.", "Framework ke baghair voice agent banayein. Har sabaq mein Python lab azmayein.")}</p>
        <p><Link href="/stage-b">{T("Open Stage B", "Stage B kholein")}</Link></p>
        <div className={styles.lessonGrid}>
          {STAGE_B.map(({ id, title }) => (
            <Link key={id} href={`/stage-b/${id}`} className={styles.lab}>
              <span className={styles.labTop}><span className={styles.label}>{id.toUpperCase()}</span></span>
              <span className={styles.labName} lang="en">{title}</span>
              <span className={styles.open}>{T("Open", "Kholein")} <Icon name="next" /></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
