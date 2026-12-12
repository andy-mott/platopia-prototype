import { useEffect, useState } from "react";
import { PG, PG_FONTS, PG_RADIUS, loadPgFonts } from "./theme";

// Plan a Gathering, as it is on staging, with ways to tell people what comes after this step.
// Steps and copy mirror shortwave webapp/app/gatherings/new-gathering-page.tsx.

const STEPS = ["Basics", "Details", "Review"];

const VARIANTS = [
  { id: "today", name: "Today", note: "What staging shows now." },
  { id: "inline", name: "A · Inline", note: "Next and Then ride along on the step line." },
  { id: "two-line", name: "B · Two lines", note: "A quiet second line says what comes next." },
  { id: "path", name: "C · Path", note: "The whole path, with this step lit. No step numbers." },
];

const NEXT_LINES = {
  1: "Next, add details. Then review and publish.",
  2: "Next, review it. Then publish.",
  3: "Last step. Then publish and share it.",
};

const SAMPLE = {
  title: "Board games at Andy's",
  location: "Kingfield, Minneapolis",
  times: ["Fri, Jan 9 · 7:00 to 10:00 PM", "Sat, Jan 10 · 2:00 to 5:00 PM"],
  threshold: 4,
};

export default function StepHintsExperience() {
  const [step, setStep] = useState(1);
  const [variant, setVariant] = useState("two-line");

  useEffect(loadPgFonts, []);

  const next = () => setStep((s) => Math.min(s + 1, 3));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  return (
    <div style={s.page}>
      <header style={s.topBar}>
        <span style={s.wordmark}>Quorum</span>
        <span style={s.signIn}>Sign in</span>
      </header>

      <main style={s.main}>
        <section style={s.card}>
          <StepDots step={step} />
          <StepHeader step={step} variant={variant} />
          {step === 1 && <BasicsStep onNext={next} />}
          {step === 2 && <DetailsStep onNext={next} onBack={back} />}
          {step === 3 && <ReviewStep onBack={back} />}
        </section>
      </main>

      <Controls step={step} setStep={setStep} variant={variant} setVariant={setVariant} />
    </div>
  );
}

function StepDots({ step }) {
  return (
    <div style={s.dots} aria-hidden>
      {STEPS.map((name, i) => (
        <span key={name} style={i + 1 === step ? s.dotOn : s.dotOff} />
      ))}
    </div>
  );
}

function StepHeader({ step, variant }) {
  const name = STEPS[step - 1];
  if (variant === "path") return <PathHeader step={step} />;

  const base = (
    <>
      Step {step} of {STEPS.length} · <span style={s.stepName}>{name}</span>
    </>
  );

  if (variant === "inline") {
    const upcoming = STEPS.slice(step);
    return (
      <p style={s.stepLabel}>
        {base}
        {upcoming[0] && <span style={s.inlineHint}> · Next: {upcoming[0]}</span>}
        {upcoming[1] && <span style={s.inlineHint}> · Then: {upcoming[1]}</span>}
        {step === 3 && <span style={s.inlineHint}> · Then: publish</span>}
      </p>
    );
  }

  if (variant === "two-line") {
    return (
      <div style={s.twoLine}>
        <p style={{ ...s.stepLabel, marginBottom: 4 }}>{base}</p>
        <p style={s.nextLine}>{NEXT_LINES[step]}</p>
      </div>
    );
  }

  return <p style={s.stepLabel}>{base}</p>;
}

function PathHeader({ step }) {
  return (
    <ol style={s.path} aria-label="Steps">
      {STEPS.map((name, i) => {
        const n = i + 1;
        const state = n < step ? "done" : n === step ? "now" : "later";
        return (
          <li key={name} style={s.pathItem}>
            {i > 0 && <span style={s.pathSep}>›</span>}
            <span style={s.pathStep[state]}>
              {state === "done" && <span style={s.check}>✓ </span>}
              {name}
            </span>
          </li>
        );
      })}
      <li style={s.pathItem}>
        <span style={s.pathSep}>›</span>
        <span style={s.pathStep.later}>Publish</span>
      </li>
    </ol>
  );
}

function BasicsStep({ onNext }) {
  return (
    <>
      <h1 style={s.h1}>Plan a Gather<span style={{ color: PG.primary }}>.</span>ing</h1>
      <p style={s.sub}>What's happening, where, and when could it be?</p>
      <Field label="What" defaultValue={SAMPLE.title} />
      <Field label="Where" defaultValue={SAMPLE.location} />
      <p style={s.label}>When</p>
      <Tile title="Add a time" hint="One time if it's settled, or a few for people to choose from." />
      <Actions primary="Continue" onPrimary={onNext} />
    </>
  );
}

function DetailsStep({ onNext, onBack }) {
  return (
    <>
      <h1 style={s.h1}>Add details</h1>
      <p style={s.sub}>Optional. Tell people more, or skip ahead.</p>
      <div style={{ display: "grid", gap: 14, marginTop: 26 }}>
        <Tile title="Add a description" hint="What to expect, what to bring." icon="text" />
        <Tile
          title="Add how to get there"
          hint="An address, directions, or where to meet. Only people you let in see it."
          icon="pin"
        />
      </div>
      <Actions primary="Skip" onPrimary={onNext} onBack={onBack} />
    </>
  );
}

function ReviewStep({ onBack }) {
  return (
    <>
      <p style={{ ...s.sub, marginTop: 0 }}>Check it over, then publish. This is what people see.</p>
      <article style={s.preview}>
        <h1 style={{ ...s.h1, fontSize: 28 }}>{SAMPLE.title}</h1>
        <p style={s.previewHeading}>Where</p>
        <p style={s.previewBody}>{SAMPLE.location}</p>
        <p style={s.previewHeading}>When</p>
        {SAMPLE.times.map((t) => (
          <p key={t} style={s.previewBody}>
            {t}
          </p>
        ))}
        <p style={s.previewNote}>Happens once {SAMPLE.threshold} people say yes.</p>
      </article>
      <Actions primary="Continue to publish" onPrimary={() => {}} onBack={onBack} />
    </>
  );
}

function Field({ label, defaultValue }) {
  return (
    <label style={{ display: "block", marginTop: 26 }}>
      <span style={{ ...s.label, marginTop: 0 }}>{label}</span>
      <input style={s.input} defaultValue={defaultValue} />
    </label>
  );
}

function Tile({ title, hint, icon = "calendar" }) {
  return (
    <button type="button" style={s.tile}>
      <span style={s.tileIcon}>
        <TileIcon kind={icon} />
      </span>
      <span style={{ textAlign: "left" }}>
        <span style={s.tileTitle}>{title}</span>
        <span style={s.tileHint}>{hint}</span>
      </span>
    </button>
  );
}

function TileIcon({ kind }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: PG.primary, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  if (kind === "text")
    return (
      <svg {...common}>
        <path d="M5 7h14M5 12h14M5 17h9" />
      </svg>
    );
  if (kind === "pin")
    return (
      <svg {...common}>
        <path d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11z" />
        <circle cx="12" cy="10" r="2.2" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M9 3v4M15 3v4M12 13v4M10 15h4" />
    </svg>
  );
}

function Actions({ primary, onPrimary, onBack }) {
  return (
    <div style={s.actions}>
      {onBack && (
        <button type="button" style={s.backBtn} onClick={onBack}>
          Back
        </button>
      )}
      <button type="button" style={s.primaryBtn} onClick={onPrimary}>
        {primary}
      </button>
    </div>
  );
}

function Controls({ step, setStep, variant, setVariant }) {
  const current = VARIANTS.find((v) => v.id === variant);
  return (
    <aside style={s.controls}>
      <div style={s.controlsRow}>
        <span style={s.controlsTitle}>Step hints</span>
        <div style={s.chips}>
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVariant(v.id)}
              style={v.id === variant ? s.chipOn : s.chip}
            >
              {v.name}
            </button>
          ))}
        </div>
      </div>
      <div style={s.controlsRow}>
        <span style={s.controlsNote}>{current.note}</span>
        <div style={s.chips}>
          {STEPS.map((name, i) => (
            <button
              key={name}
              type="button"
              onClick={() => setStep(i + 1)}
              style={i + 1 === step ? s.chipOn : s.chip}
            >
              {i + 1}. {name}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

const chip = {
  border: `1px solid ${PG.cardBorder}`,
  background: "transparent",
  color: PG.textMuted,
  borderRadius: 999,
  padding: "6px 12px",
  fontSize: 13,
  fontFamily: PG_FONTS.body,
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const pathBase = { fontSize: 14, fontFamily: PG_FONTS.body };

const s = {
  page: {
    minHeight: "100vh",
    background: PG.page,
    color: PG.text,
    fontFamily: PG_FONTS.body,
    paddingBottom: 170,
  },
  topBar: {
    maxWidth: 560,
    margin: "0 auto",
    padding: "64px 22px 0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  wordmark: { fontFamily: PG_FONTS.heading, fontSize: 22, fontWeight: 600, color: PG.primary },
  signIn: { fontSize: 15, fontWeight: 500, color: PG.primary },
  main: { maxWidth: 560, margin: "0 auto", padding: "30px 14px" },
  card: {
    background: PG.card,
    border: `1px solid ${PG.cardBorder}`,
    borderRadius: PG_RADIUS.card,
    padding: "26px 26px 26px",
    minHeight: 560,
    display: "flex",
    flexDirection: "column",
  },
  dots: { display: "flex", gap: 10, alignItems: "center", marginBottom: 26 },
  dotOn: { width: 32, height: 10, borderRadius: 999, background: PG.primary },
  dotOff: { width: 10, height: 10, borderRadius: 999, background: PG.dotOff },
  stepLabel: { margin: "0 0 20px", fontSize: 14, color: PG.textMuted, lineHeight: 1.5 },
  stepName: { color: PG.text, fontWeight: 500 },
  inlineHint: { color: PG.textMuted },
  twoLine: { marginBottom: 20 },
  nextLine: { margin: 0, fontSize: 13.5, color: PG.textMuted, lineHeight: 1.45 },
  path: { listStyle: "none", padding: 0, margin: "0 0 20px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 },
  pathItem: { display: "flex", alignItems: "center", gap: 6 },
  pathSep: { color: PG.dotOff, fontSize: 16 },
  pathStep: {
    done: { ...pathBase, color: PG.textMuted },
    now: { ...pathBase, color: PG.text, fontWeight: 600, background: PG.primarySoft, padding: "3px 10px", borderRadius: 999 },
    later: { ...pathBase, color: PG.textMuted, opacity: 0.7 },
  },
  check: { color: PG.primary },
  h1: { fontFamily: PG_FONTS.heading, fontSize: 30, fontWeight: 600, margin: 0, lineHeight: 1.2 },
  sub: { margin: "8px 0 0", fontSize: 16, color: PG.textMuted, lineHeight: 1.5 },
  label: { display: "block", fontSize: 14, color: PG.textMuted, margin: "26px 0 10px" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    height: 50,
    background: PG.input,
    border: `1px solid ${PG.inputBorder}`,
    borderRadius: PG_RADIUS.input,
    color: PG.text,
    padding: "0 16px",
    fontSize: 16,
    fontFamily: PG_FONTS.body,
    outline: "none",
  },
  tile: {
    width: "100%",
    display: "flex",
    gap: 16,
    alignItems: "center",
    background: PG.tile,
    border: "none",
    borderRadius: PG_RADIUS.tile,
    padding: "16px 16px",
    color: PG.text,
    cursor: "pointer",
    fontFamily: PG_FONTS.body,
  },
  tileIcon: {
    flex: "0 0 auto",
    width: 44,
    height: 44,
    borderRadius: 14,
    background: PG.tileIcon,
    display: "grid",
    placeItems: "center",
  },
  tileTitle: { display: "block", fontSize: 16, fontWeight: 500 },
  tileHint: { display: "block", fontSize: 14, color: PG.textMuted, marginTop: 3, lineHeight: 1.4 },
  preview: { marginTop: 16, background: PG.muted, borderRadius: 22, padding: 22 },
  previewHeading: { margin: "18px 0 4px", fontSize: 13, color: PG.textMuted },
  previewBody: { margin: "2px 0", fontSize: 16 },
  previewNote: { margin: "6px 0 0", fontSize: 14, color: PG.textMuted },
  actions: { marginTop: "auto", paddingTop: 28, display: "flex", justifyContent: "flex-end", gap: 12 },
  primaryBtn: {
    background: PG.primary,
    color: PG.primaryText,
    border: "none",
    borderRadius: PG_RADIUS.button,
    height: 48,
    padding: "0 30px",
    fontSize: 16,
    fontWeight: 500,
    fontFamily: PG_FONTS.body,
    cursor: "pointer",
  },
  backBtn: {
    background: "transparent",
    color: PG.text,
    border: `1px solid ${PG.cardBorder}`,
    borderRadius: PG_RADIUS.button,
    height: 48,
    padding: "0 22px",
    fontSize: 16,
    fontFamily: PG_FONTS.body,
    cursor: "pointer",
  },
  controls: {
    position: "fixed",
    left: "50%",
    bottom: 16,
    transform: "translateX(-50%)",
    width: "min(560px, calc(100% - 24px))",
    boxSizing: "border-box",
    background: "rgba(20,19,17,0.94)",
    border: `1px dashed ${PG.tertiary}`,
    borderRadius: 18,
    padding: "10px 12px",
    display: "grid",
    gap: 8,
    backdropFilter: "blur(8px)",
  },
  controlsRow: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  controlsTitle: { fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: PG.tertiary },
  controlsNote: { fontSize: 12.5, color: PG.textMuted, flex: "1 1 160px" },
  chips: { display: "flex", flexWrap: "wrap", gap: 6 },
  chip,
  chipOn: { ...chip, background: PG.primarySoft, color: PG.text, borderColor: PG.primary },
};
