import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { PG, PG_FONTS, PG_RADIUS, loadPgFonts } from "./theme";

// One-screen Plan a Gathering: What, Where and When are enough to publish.
// Details become optional extras on the same screen instead of their own step.
// Field copy mirrors shortwave webapp/app/gatherings/new-gathering-page.tsx and detail-fields.tsx;
// share buttons mirror share-invite.tsx; the Discussion card and page mirror discussion-card.tsx,
// discussion-page.tsx and composer.tsx. The QR code is new: the app doesn't have one yet.

const INVITE_URL = "https://peoplegather.ing/g/board-games-7kq2";

const SUGGESTED_TIMES = [
  "Fri, Jan 9 · 7:00 to 10:00 PM",
  "Sat, Jan 10 · 2:00 to 5:00 PM",
  "Sun, Jan 11 · 1:00 to 4:00 PM",
];

const DETAILS = [
  {
    id: "description",
    addLabel: "Add a description",
    label: "Description",
    hint: "What to expect, what to bring.",
    placeholder: "We’ll eat, talk, and stay until the sun goes down.",
    icon: "text",
  },
  {
    id: "gettingThere",
    addLabel: "Add how to get there",
    label: "Getting there",
    hint: "An address, directions, or where to meet. Only people you let in see it.",
    placeholder: "Come in by the north gate and look for the red blanket.",
    icon: "pin",
  },
];

export default function PublishNowExperience() {
  const [organizer, setOrganizer] = useState("new");
  const [screen, setScreen] = useState("plan");
  const [title, setTitle] = useState("Board games at Andy's");
  const [location, setLocation] = useState("Kingfield, Minneapolis");
  const [times, setTimes] = useState([SUGGESTED_TIMES[0]]);
  const [showDetails, setShowDetails] = useState(false);
  const [details, setDetails] = useState({});
  const [posts, setPosts] = useState([]);

  useEffect(loadPgFonts, []);

  const ready = title.trim() !== "" && location.trim() !== "" && times.length > 0;
  const reset = () => {
    setScreen("plan");
    setShowDetails(false);
    setDetails({});
    setPosts([]);
  };
  const publish = () => setScreen(organizer === "new" ? "organizer" : "published");

  return (
    <div style={s.page}>
      <header style={s.topBar}>
        <span style={s.wordmark}>Quorum</span>
        <span style={s.signIn}>{organizer === "signed-in" ? "Andy" : "Sign in"}</span>
      </header>

      <main style={s.main}>
        <section style={s.card}>
          {screen === "plan" && (
            <PlanScreen
              title={title}
              setTitle={setTitle}
              location={location}
              setLocation={setLocation}
              times={times}
              setTimes={setTimes}
              showDetails={showDetails}
              setShowDetails={setShowDetails}
              details={details}
              setDetails={setDetails}
              ready={ready}
              onPublish={publish}
            />
          )}
          {screen === "organizer" && (
            <OrganizerScreen onBack={() => setScreen("plan")} onSend={() => setScreen("code")} />
          )}
          {screen === "code" && (
            <CodeScreen onBack={() => setScreen("organizer")} onConfirm={() => setScreen("published")} />
          )}
          {screen === "published" && (
            <PublishedScreen title={title} location={location} times={times} details={details} posts={posts} onOpenDiscussion={() => setScreen("discussion")} />
          )}
          {screen === "discussion" && (
            <DiscussionScreen title={title} posts={posts} setPosts={setPosts} onBack={() => setScreen("published")} />
          )}
        </section>
      </main>

      <Controls organizer={organizer} setOrganizer={setOrganizer} onReset={reset} screen={screen} />
    </div>
  );
}

function PlanScreen(props) {
  const { title, setTitle, location, setLocation, times, setTimes, showDetails, setShowDetails, details, setDetails, ready, onPublish } = props;
  const nextSuggestion = SUGGESTED_TIMES.find((t) => !times.includes(t));

  return (
    <>
      <h1 style={s.h1}>Plan a Gather<span style={{ color: PG.primary }}>.</span>ing</h1>
      <p style={s.sub}>What's happening, where, and when could it be?</p>

      <Field label="What" value={title} onChange={setTitle} placeholder="Board games, a walk around the lake…" />
      <Field label="Where" value={location} onChange={setLocation} placeholder="A park, a café, my place…" />

      <p style={s.label}>When</p>
      <div style={{ display: "grid", gap: 8 }}>
        {times.map((t) => (
          <div key={t} style={s.timeRow}>
            <span>{t}</span>
            <button type="button" style={s.removeBtn} aria-label={`Remove ${t}`} onClick={() => setTimes(times.filter((x) => x !== t))}>
              ×
            </button>
          </div>
        ))}
        {nextSuggestion && (
          <Tile
            title={times.length === 0 ? "Add a time" : "Add another time"}
            hint={times.length === 0 ? "One time if it's settled, or a few for people to choose from." : "Give people a few to choose from."}
            onClick={() => setTimes([...times, nextSuggestion])}
          />
        )}
      </div>

      {showDetails && (
        <div style={{ display: "grid", gap: 14, marginTop: 26 }}>
          {DETAILS.map((d) =>
            details[d.id] === undefined ? (
              <Tile key={d.id} title={d.addLabel} hint={d.hint} icon={d.icon} onClick={() => setDetails({ ...details, [d.id]: "" })} />
            ) : (
              <label key={d.id} style={{ display: "block" }}>
                <span style={{ ...s.label, marginTop: 0 }}>{d.label}</span>
                <textarea
                  style={s.textarea}
                  value={details[d.id]}
                  placeholder={d.placeholder}
                  onChange={(e) => setDetails({ ...details, [d.id]: e.target.value })}
                />
              </label>
            )
          )}
        </div>
      )}

      <div style={s.actions}>
        {!showDetails && (
          <button type="button" style={s.textBtn} onClick={() => setShowDetails(true)}>
            + Add more details
          </button>
        )}
        <button type="button" style={ready ? s.primaryBtn : s.primaryBtnOff} disabled={!ready} onClick={onPublish}>
          Publish
        </button>
      </div>
      <p style={s.footnote}>You can add or change details after it's published.</p>
    </>
  );
}

function OrganizerScreen({ onBack, onSend }) {
  return (
    <>
      <h1 style={s.h1}>Publish your Gathering</h1>
      <p style={s.sub}>Add your name and number. We'll text you a code to confirm the number.</p>
      <Field label="Your name" defaultValue="Andy" />
      <Field label="Phone number" defaultValue="(612) 555-0142" />
      <div style={s.actions}>
        <button type="button" style={s.backBtn} onClick={onBack}>
          Back
        </button>
        <button type="button" style={s.primaryBtn} onClick={onSend}>
          Text me a code
        </button>
      </div>
      <p style={s.footnote}>Only the first time. After this, Publish is one tap on this device.</p>
    </>
  );
}

function CodeScreen({ onBack, onConfirm }) {
  return (
    <>
      <h1 style={s.h1}>Enter your code</h1>
      <p style={s.sub}>We texted a 6-digit code to (612) 555-0142.</p>
      <Field label="Code" defaultValue="482 913" />
      <div style={s.actions}>
        <button type="button" style={s.backBtn} onClick={onBack}>
          Back
        </button>
        <button type="button" style={s.primaryBtn} onClick={onConfirm}>
          Publish
        </button>
      </div>
    </>
  );
}

function PublishedScreen({ title, location, times, details, posts, onOpenDiscussion }) {
  const [copied, setCopied] = useState(false);
  const [bigQr, setBigQr] = useState(false);
  const qr = useQrSvg(INVITE_URL);
  const message = `Join me: ${title} ${INVITE_URL}`;

  return (
    <>
      <p style={s.kicker}>It's live</p>
      <h1 style={s.h1}>{title}</h1>
      <p style={s.sub}>Invite people however suits: show the code, or send the link.</p>

      <button type="button" style={s.qrCard} onClick={() => setBigQr(true)} aria-label="Show the code full screen">
        <span style={s.qrBox} dangerouslySetInnerHTML={{ __html: qr }} />
        <span style={s.qrText}>
          <span style={s.qrTitle}>Scan to join</span>
          <span style={s.qrHint}>Hold up your phone at the coffee shop, the trailhead, the meeting. Tap to make it bigger.</span>
        </span>
      </button>

      <div style={s.shareRow}>
        <button type="button" style={{ ...s.primaryBtn, flex: 1 }} onClick={() => setCopied(true)}>
          {copied ? "Link copied" : "Share invite link"}
        </button>
        <a style={s.chipLink} href={`sms:?&body=${encodeURIComponent(message)}`}>
          Text it
        </a>
        <a style={s.chipLink} href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message)}`}>
          Email it
        </a>
      </div>

      <article style={s.preview}>
        <p style={s.previewHeading}>Where</p>
        <p style={s.previewBody}>{location}</p>
        <p style={s.previewHeading}>When</p>
        {times.map((t) => (
          <p key={t} style={s.previewBody}>
            {t}
          </p>
        ))}
        {details.description ? (
          <>
            <p style={s.previewHeading}>About it</p>
            <p style={s.previewBody}>{details.description}</p>
          </>
        ) : null}
      </article>

      <DiscussionCard posts={posts} onOpen={onOpenDiscussion} />

      <div style={s.actions}>
        <button type="button" style={s.textBtn}>
          + Add details
        </button>
      </div>

      {bigQr && <BigQr title={title} qr={qr} onClose={() => setBigQr(false)} />}
    </>
  );
}

function DiscussionCard({ posts, onOpen }) {
  const latest = posts[posts.length - 1];
  return (
    <button type="button" style={{ ...s.tile, marginTop: 16 }} onClick={onOpen}>
      <span style={s.tileIcon}>
        <TileIcon kind="speech" />
      </span>
      <span style={{ textAlign: "left", minWidth: 0, flex: 1 }}>
        <span style={{ ...s.tileTitle, fontFamily: PG_FONTS.heading, fontSize: 18, fontWeight: 600 }}>Discussion</span>
        <span style={{ ...s.tileHint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {latest ? `${latest.author}: ${latest.text}` : "Nobody has posted yet. Say hello."}
        </span>
      </span>
      <span style={{ color: PG.textMuted, fontSize: 22 }}>›</span>
    </button>
  );
}

const STARTERS = ["Say hello", "What should people bring?", "Which time works for you?"];

function DiscussionScreen({ title, posts, setPosts, onBack }) {
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const roots = posts.filter((p) => p.replyTo === null);
  const send = () => {
    if (!text.trim()) return;
    setPosts([...posts, { id: posts.length + 1, author: "Andy", text: text.trim(), replyTo, when: "Just now" }]);
    setText("");
    setReplyTo(null);
  };
  const replyingTo = posts.find((p) => p.id === replyTo);

  return (
    <>
      <button type="button" style={{ ...s.textBtn, alignSelf: "flex-start", padding: 0, height: 32, marginBottom: 8 }} onClick={onBack}>
        ‹ {title}
      </button>
      <h1 style={s.h1}>Discussion</h1>
      <p style={s.sub}>Only you and the people you let in can read and post here.</p>

      {roots.length === 0 ? (
        <div style={s.emptyDiscussion}>
          <p style={{ margin: 0, color: PG.textMuted }}>Nobody has posted yet. Get it started:</p>
          <div style={{ ...s.chips, marginTop: 10 }}>
            {STARTERS.map((st) => (
              <button key={st} type="button" style={s.chip} onClick={() => setText(st === "Say hello" ? "Hi all! Looking forward to it." : st)}>
                {st}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ol style={s.postList}>
          {roots.map((root) => (
            <li key={root.id}>
              <Post post={root} onReply={() => setReplyTo(root.id)} />
              {posts
                .filter((r) => r.replyTo === root.id)
                .map((r) => (
                  <div key={r.id} style={{ paddingLeft: 42, marginTop: 10 }}>
                    <Post post={r} />
                  </div>
                ))}
            </li>
          ))}
        </ol>
      )}

      <div style={s.composer}>
        {replyingTo && (
          <div style={s.replyBar}>
            <span>Replying to {replyingTo.author}</span>
            <button type="button" style={s.removeBtn} aria-label="Cancel reply" onClick={() => setReplyTo(null)}>
              ×
            </button>
          </div>
        )}
        <textarea
          style={{ ...s.textarea, minHeight: 72 }}
          value={text}
          placeholder={replyTo ? "Reply in this Thread…" : "Write a Post…"}
          onChange={(e) => setText(e.target.value)}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
          <button type="button" style={text.trim() ? s.primaryBtn : s.primaryBtnOff} disabled={!text.trim()} onClick={send}>
            Post
          </button>
        </div>
      </div>
    </>
  );
}

function Post({ post, onReply }) {
  return (
    <article style={{ display: "flex", gap: 10 }}>
      <span style={s.avatar}>{post.author[0]}</span>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 14 }}>
          <strong style={{ fontWeight: 600 }}>{post.author}</strong>
          <span style={{ color: PG.textMuted }}> · {post.when}</span>
        </p>
        <p style={{ margin: "3px 0 0", fontSize: 16, lineHeight: 1.45 }}>{post.text}</p>
        {onReply && (
          <button type="button" style={s.replyBtn} onClick={onReply}>
            Reply
          </button>
        )}
      </div>
    </article>
  );
}

function BigQr({ title, qr, onClose }) {
  return (
    <button type="button" style={s.bigQrOverlay} onClick={onClose} aria-label="Close the code">
      <span style={s.bigQrTitle}>{title}</span>
      <span style={s.bigQrBox} dangerouslySetInnerHTML={{ __html: qr }} />
      <span style={s.bigQrHint}>Point a phone camera here to join</span>
      <span style={s.bigQrClose}>Tap anywhere to close</span>
    </button>
  );
}

function useQrSvg(url) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: PG.page, light: "#f4f1ec" } }).then(setSvg);
  }, [url]);
  return svg;
}

function Field({ label, value, onChange, defaultValue, placeholder }) {
  const controlled = onChange ? { value, onChange: (e) => onChange(e.target.value) } : { defaultValue };
  return (
    <label style={{ display: "block", marginTop: 24 }}>
      <span style={{ ...s.label, marginTop: 0 }}>{label}</span>
      <input style={s.input} placeholder={placeholder} {...controlled} />
    </label>
  );
}

function Tile({ title, hint, icon = "calendar", onClick }) {
  return (
    <button type="button" style={s.tile} onClick={onClick}>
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
  if (kind === "speech")
    return (
      <svg {...common}>
        <path d="M4 5h16v11H9l-5 4z" />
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

function Controls({ organizer, setOrganizer, onReset, screen }) {
  const options = [
    { id: "new", name: "First-time organizer" },
    { id: "signed-in", name: "Returning, this device" },
  ];
  return (
    <aside style={s.controls}>
      <div style={s.controlsRow}>
        <span style={s.controlsTitle}>Publish right away</span>
        <button type="button" style={s.chip} onClick={onReset}>
          {screen === "plan" ? "Reset" : "Start over"}
        </button>
      </div>
      <div style={s.chips}>
        {options.map((o) => (
          <button key={o.id} type="button" onClick={() => setOrganizer(o.id)} style={o.id === organizer ? s.chipOn : s.chip}>
            {o.name}
          </button>
        ))}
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

const primaryBtn = {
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
};

const s = {
  page: { minHeight: "100vh", background: PG.page, color: PG.text, fontFamily: PG_FONTS.body, paddingBottom: 150 },
  topBar: { maxWidth: 560, margin: "0 auto", padding: "64px 22px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline" },
  wordmark: { fontFamily: PG_FONTS.heading, fontSize: 22, fontWeight: 600, color: PG.primary },
  signIn: { fontSize: 15, fontWeight: 500, color: PG.primary },
  main: { maxWidth: 560, margin: "0 auto", padding: "30px 14px" },
  card: { background: PG.card, border: `1px solid ${PG.cardBorder}`, borderRadius: PG_RADIUS.card, padding: 26, display: "flex", flexDirection: "column" },
  kicker: { margin: "0 0 8px", fontSize: 14, color: PG.primary, fontWeight: 500 },
  h1: { fontFamily: PG_FONTS.heading, fontSize: 30, fontWeight: 600, margin: 0, lineHeight: 1.2 },
  sub: { margin: "8px 0 0", fontSize: 16, color: PG.textMuted, lineHeight: 1.5 },
  label: { display: "block", fontSize: 14, color: PG.textMuted, margin: "24px 0 10px" },
  input: { width: "100%", boxSizing: "border-box", height: 50, background: PG.input, border: `1px solid ${PG.inputBorder}`, borderRadius: PG_RADIUS.input, color: PG.text, padding: "0 16px", fontSize: 16, fontFamily: PG_FONTS.body, outline: "none" },
  textarea: { width: "100%", boxSizing: "border-box", minHeight: 88, background: PG.input, border: `1px solid ${PG.inputBorder}`, borderRadius: PG_RADIUS.input, color: PG.text, padding: "12px 16px", fontSize: 16, fontFamily: PG_FONTS.body, outline: "none", resize: "vertical" },
  timeRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: PG.primarySoft, borderRadius: 16, padding: "12px 12px 12px 16px", fontSize: 15 },
  removeBtn: { background: "transparent", border: "none", color: PG.textMuted, fontSize: 22, lineHeight: 1, cursor: "pointer", padding: "0 6px" },
  tile: { width: "100%", display: "flex", gap: 16, alignItems: "center", background: PG.tile, border: "none", borderRadius: PG_RADIUS.tile, padding: 16, color: PG.text, cursor: "pointer", fontFamily: PG_FONTS.body },
  tileIcon: { flex: "0 0 auto", width: 44, height: 44, borderRadius: 14, background: PG.tileIcon, display: "grid", placeItems: "center" },
  tileTitle: { display: "block", fontSize: 16, fontWeight: 500 },
  tileHint: { display: "block", fontSize: 14, color: PG.textMuted, marginTop: 3, lineHeight: 1.4 },
  actions: { paddingTop: 28, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12, flexWrap: "wrap" },
  primaryBtn,
  primaryBtnOff: { ...primaryBtn, opacity: 0.4, cursor: "not-allowed" },
  backBtn: { background: "transparent", color: PG.text, border: `1px solid ${PG.cardBorder}`, borderRadius: PG_RADIUS.button, height: 48, padding: "0 22px", fontSize: 16, fontFamily: PG_FONTS.body, cursor: "pointer" },
  textBtn: { background: "transparent", color: PG.primary, border: "none", height: 48, padding: "0 8px", fontSize: 16, fontWeight: 500, fontFamily: PG_FONTS.body, cursor: "pointer", marginRight: "auto" },
  footnote: { margin: "12px 0 0", fontSize: 13, color: PG.textMuted, textAlign: "right" },
  qrCard: { marginTop: 22, width: "100%", display: "flex", gap: 16, alignItems: "center", background: PG.tile, border: "none", borderRadius: PG_RADIUS.tile, padding: 14, color: PG.text, cursor: "pointer", fontFamily: PG_FONTS.body, textAlign: "left" },
  qrBox: { flex: "0 0 auto", width: 112, height: 112, borderRadius: 14, overflow: "hidden", background: "#f4f1ec", display: "block", lineHeight: 0 },
  qrText: { display: "block" },
  qrTitle: { display: "block", fontSize: 17, fontWeight: 600 },
  qrHint: { display: "block", fontSize: 14, color: PG.textMuted, marginTop: 4, lineHeight: 1.4 },
  shareRow: { marginTop: 14, display: "flex", alignItems: "center", gap: 6 },
  chipLink: { color: PG.primary, textDecoration: "none", fontSize: 15, fontWeight: 500, padding: "0 10px", whiteSpace: "nowrap" },
  emptyDiscussion: { marginTop: 22, background: PG.muted, borderRadius: 18, padding: 16 },
  postList: { listStyle: "none", padding: 0, margin: "22px 0 0", display: "grid", gap: 18 },
  avatar: { flex: "0 0 auto", width: 32, height: 32, borderRadius: 999, background: PG.primarySoft, color: PG.primary, display: "grid", placeItems: "center", fontWeight: 600, fontSize: 14 },
  replyBtn: { background: "transparent", border: "none", color: PG.primary, fontSize: 14, fontWeight: 500, padding: "4px 0", cursor: "pointer", fontFamily: PG_FONTS.body },
  composer: { marginTop: 22, borderTop: `1px solid ${PG.cardBorder}`, paddingTop: 16 },
  replyBar: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14, color: PG.textMuted, marginBottom: 8 },
  bigQrOverlay: { position: "fixed", inset: 0, zIndex: 50, background: PG.page, border: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: 24, color: PG.text, fontFamily: PG_FONTS.body, cursor: "pointer" },
  bigQrTitle: { fontFamily: PG_FONTS.heading, fontSize: 28, fontWeight: 600, textAlign: "center" },
  bigQrBox: { width: "min(80vw, 360px)", aspectRatio: "1", borderRadius: 24, overflow: "hidden", background: "#f4f1ec", display: "block", lineHeight: 0, padding: 12, boxSizing: "border-box" },
  bigQrHint: { fontSize: 16, color: PG.textMuted },
  bigQrClose: { fontSize: 13, color: PG.textMuted, opacity: 0.7 },
  preview: { marginTop: 16, background: PG.muted, borderRadius: 22, padding: "6px 20px 18px" },
  previewHeading: { margin: "14px 0 4px", fontSize: 13, color: PG.textMuted },
  previewBody: { margin: "2px 0", fontSize: 16 },
  controls: { position: "fixed", left: "50%", bottom: 16, transform: "translateX(-50%)", width: "min(560px, calc(100% - 24px))", boxSizing: "border-box", background: "rgba(20,19,17,0.94)", border: `1px dashed ${PG.tertiary}`, borderRadius: 18, padding: "10px 12px", display: "grid", gap: 8, backdropFilter: "blur(8px)" },
  controlsRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
  controlsTitle: { fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: PG.tertiary },
  chips: { display: "flex", flexWrap: "wrap", gap: 6 },
  chip,
  chipOn: { ...chip, background: PG.primarySoft, color: PG.text, borderColor: PG.primary },
};
