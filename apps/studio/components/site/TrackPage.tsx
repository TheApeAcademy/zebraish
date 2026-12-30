"use client";

// Track project: the zebra is the progress bar. Opened from the private link (/track?token=...),
// from this device's last project, or with the project code and the contact the client gave us.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Answers } from "@zebraish/lib/catalogue/types";
import { findProjectAccess, loadTrackerView, sendTrackerMessage, type TrackerView } from "@/lib/actions/client-tracker";
import { describeSelections } from "@/lib/catalogue/describe";
import { getProjectType } from "@/lib/catalogue/engine";
import { filmTo } from "@/lib/fx/page";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { track } from "@/lib/track";
import { tr, translateTree } from "@/lib/zebraish/i18n";
import { Footer, Header, useEffects } from "./frame";
import { field, h1, h2, INK, money, page, PAPER, pill, recallToken, rememberToken, textButton, wrap } from "./ui";

type View = Extract<TrackerView, { ok: true }>;

const STATUS: Record<string, string> = {
  lead: "Brief received",
  configuration_started: "Brief in progress",
  checkout_initiated: "Awaiting payment",
  payment_pending: "Awaiting payment",
  awaiting_payment: "Awaiting payment",
  draft: "Brief in progress",
  payment_confirmed: "Paid, starting soon",
  awaiting_information: "Waiting on you",
  in_queue: "In the queue",
  in_progress: "In progress",
  internal_review: "Internal review",
  client_review: "Ready for your review",
  revision_requested: "Revision requested",
  revision_in_progress: "Revising",
  completed: "Completed",
  closed: "Closed",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

// Moments in the film, puddle to finished zebra. Stages are spread across them.
const FILM = [0.5, 1.0, 1.5, 2.4, 2.75, 3.05, 3.45, 3.85, 4.36];
const moment = (p: number) => {
  const x = Math.min(1, Math.max(0, p)) * (FILM.length - 1);
  const i = Math.floor(x);
  return FILM[i] + ((FILM[i + 1] ?? FILM[i]) - FILM[i]) * (x - i);
};

const STRIPE = [
  "M40 0C34 70 2 130 8 210C11 250 4 280 0 300L64 300C74 262 62 226 66 188C72 120 96 74 98 0Z",
  "M30 0C44 62 20 120 10 176C2 224 10 262 22 300L78 300C62 258 66 214 78 168C92 116 104 60 88 0Z",
  "M36 0C20 60 26 104 16 160C8 210 0 250 6 300L58 300C56 246 74 214 78 160C82 104 92 50 100 0Z",
];

const EXAMPLE: View = {
  ok: true,
  overview: {
    project_code: "Example project",
    first_name: "",
    project_type: "website",
    status: "client_review",
    price: null,
    currency: "EUR",
    price_confirmed: false,
    price_confirmed_at: null,
    payable: false,
    configuration: { idea: "A home for my candle brand, for people buying gifts." },
    created_at: "",
  },
  tracker: {
    project_code: "",
    status: "client_review",
    hold_state: "awaiting_client",
    project_type: "website",
    total_stages: 9,
    completed_stages: 5,
    percent_complete: 56,
    current_stage_key: null,
    current_stage_label: "Your review",
    derived_status: null,
    stages: ["Submitted", "Review", "Design", "Build", "Testing", "Your review", "Changes", "Going live", "Done"].map((stage_label, i) => ({
      stage_order: i + 1,
      stage_label,
      status: i < 5 ? "complete" : i === 5 ? "in_progress" : "not_started",
    })),
    created_at: "",
  },
  messages: [
    { id: "1", sender_type: "admin", body: "Your site is ready to look at. Tell us anything you want to change." },
    { id: "2", sender_type: "client", body: "Love it! Can the photos on the first page be bigger?" },
    { id: "3", sender_type: "admin", body: "Easy. Anything else before we make the changes?" },
  ] as View["messages"],
};

function Lookup({ start, onFound, onExample }: { start: string; onFound: (token: string) => Promise<string>; onExample: () => void }) {
  const { lang } = useLanguage();
  const [code, setCode] = useState("");
  const [who, setWho] = useState("");
  const [error, setError] = useState(start);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const res = await findProjectAccess(code, who).catch(() => ({ error: "Couldn't reach us. Try again." }));
    if ("token" in res) {
      track("tracker_lookup_found");
      setError(await onFound(res.token));
    } else {
      track("tracker_lookup_failed");
      setError(res.error);
    }
    setBusy(false);
  };
  const label: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4, fontSize: 16, fontWeight: 700 };
  return translateTree(
    <form onSubmit={submit} noValidate style={{ maxWidth: 460, display: "flex", flexDirection: "column", gap: 26 }}>
      <h1 style={{ ...h1, fontSize: "clamp(44px, 5.2vw, 84px)" }}>Where’s my project at?</h1>
      <p style={{ margin: 0, fontSize: 19, lineHeight: 1.45, fontWeight: 500 }}>Open the private link we sent you, or type your code here.</p>
      <label style={label}>
        Project code
        <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ZB-00012" autoCapitalize="characters" autoComplete="off" style={field()} />
      </label>
      <label style={label}>
        Phone, email or handle you gave us
        <input type="text" value={who} onChange={(e) => setWho(e.target.value)} placeholder="+234 802 123 4567" style={field()} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 20px" }}>
        <button type="submit" className="cta" disabled={busy} style={pill()}>
          {busy ? "Looking…" : "Show my project"}
        </button>
        <button type="button" onClick={onExample} style={textButton()}>
          See an example
        </button>
      </div>
      <p role="alert" style={{ margin: 0, minHeight: 24, fontSize: 17, fontWeight: 700 }}>
        {error}
      </p>
    </form>,
    lang,
  );
}

function Messages({ view, token, onSent, children }: { view: View; token: string | null; onSent: (m: View["messages"]) => void; children: React.ReactNode }) {
  const { lang } = useLanguage();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    if (!token) {
      onSent([...view.messages, { ...view.messages[0], id: String(view.messages.length + 1), sender_type: "client", body }]);
      return setText("");
    }
    setBusy(true);
    setError("");
    const res = await sendTrackerMessage(token, body).catch(() => ({ error: "Couldn't send. Try again.", messages: undefined }));
    setBusy(false);
    if (res.error) return setError(res.error);
    track("tracker_message_sent");
    setText("");
    if (res.messages) onSent(res.messages);
  };
  return translateTree(
    <div style={{ flex: "1.5 1 420px", minWidth: 0, display: "flex", flexDirection: "column", gap: 22 }}>
      <h2 style={h2}>Messages</h2>
      <div role="log" aria-label="Messages" data-lenis-prevent style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 560, overflowY: "auto" }}>
        {view.messages.length ? (
          view.messages.map((m) => {
            const mine = m.sender_type === "client";
            return (
              <div
                key={m.id}
                style={{
                  alignSelf: mine ? "flex-end" : "flex-start",
                  maxWidth: "82%",
                  padding: "16px 22px",
                  borderRadius: 26,
                  background: mine ? INK : "#e3e5e6",
                  color: mine ? PAPER : INK,
                  fontSize: 18,
                  lineHeight: 1.45,
                  fontWeight: 500,
                  overflowWrap: "anywhere",
                  whiteSpace: "pre-line",
                }}
              >
                {m.body}
              </div>
            );
          })
        ) : (
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.5 }}>No messages yet. Ask us anything here.</p>
        )}
      </div>
      <form onSubmit={send} style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
        <label style={{ flex: 1, minWidth: 0 }}>
          <span className="vh">Write a message</span>
          <input type="text" value={text} maxLength={4000} onChange={(e) => setText(e.target.value)} placeholder="Write a message" style={field()} />
        </label>
        <button type="submit" className="cta" disabled={busy} style={pill()}>
          {busy ? "Sending…" : "Send"}
        </button>
      </form>
      <p role="alert" style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
        {error}
      </p>
      {children}
    </div>,
    lang,
  );
}

export function TrackPage({ token: linked }: { token?: string }) {
  const { lang } = useLanguage();
  const es = lang === "es";
  const root = useEffects();
  const film = useRef<HTMLVideoElement>(null);
  const [token, setToken] = useState<string | null>(null);
  const [view, setView] = useState<View | null>(null);
  const [loading, setLoading] = useState(!!linked);
  const [linkError, setLinkError] = useState("");
  const [look, setLook] = useState(-1);

  /** Opens a project; returns what went wrong, or "". */
  const open = useCallback(async (tk: string) => {
    const v = await loadTrackerView(tk).catch((): TrackerView => ({ ok: false, error: "Couldn't reach us. Try again in a moment." }));
    if (!v.ok) return v.error;
    rememberToken(tk);
    setToken(tk);
    setLook(-1);
    setView(v);
    window.scrollTo(0, 0);
    return "";
  }, []);

  useEffect(() => {
    const tk = linked || recallToken();
    if (!tk) return;
    // Keep the private link out of the address bar.
    if (linked) history.replaceState(history.state, "", location.pathname);
    track("tracker_opened", { with_link: !!linked });
    void (async () => {
      const wrong = await open(tk);
      if (linked) setLinkError(wrong);
      setLoading(false);
    })();
  }, [linked, open]);

  const stages = view?.tracker?.stages ?? [];
  const working = stages.findIndex((s) => s.status === "in_progress");
  const done = stages.filter((s) => s.status === "complete").length;
  const now = working >= 0 ? working : Math.min(done, stages.length - 1);
  const finished = stages.length > 0 && done === stages.length;
  const at = look < 0 ? now : look;
  const to = !view ? moment(0) : stages.length ? moment(finished && look < 0 ? 1 : at / Math.max(1, stages.length - 1)) : moment(0.12);
  useEffect(() => {
    if (film.current) filmTo(film.current, to);
  }, [to]);

  const o = view?.overview;
  const cfg = (o?.configuration ?? {}) as Answers & { idea?: string; experience?: string; world?: string };
  const kind = cfg.experience === "3d" ? "3D world" : (o?.project_type && getProjectType(o.project_type)?.label) || "Project";
  const picks = cfg.experience === "3d" ? [tr(String(cfg.world ?? ""), lang)].filter(Boolean) : o?.project_type ? describeSelections(o.project_type, cfg, lang) : [];
  const waiting = view?.tracker?.hold_state === "awaiting_client" || o?.status === "client_review" || o?.status === "awaiting_information";
  const name = stages[at]?.stage_label ?? "";
  const big = !stages.length ? "Starting soon." : at === now && waiting ? "Your turn." : `${tr(name, lang)}.`;
  const say = !stages.length
    ? "We have your brief. Your stages show up here once we start."
    : at === now && !finished
      ? waiting
        ? "We're waiting on something from you. Check your messages below."
        : view?.tracker?.hold_state
          ? "This project is paused for now. We'll message you here."
          : "We're on this now."
      : stages[at].status === "complete"
        ? "Done."
        : "Coming up.";
  const pct = Math.round(Number(view?.tracker?.percent_complete ?? 0));

  return translateTree(
    <div ref={root} className="z" style={{ ...page, background: PAPER, color: INK }}>
      <Header tuck />
      <section className="hero trk" data-s="lit" style={{ position: "relative", overflow: "hidden", background: "linear-gradient(#ccc6ba, #cdc7bd 55%, #fffaf2)" }}>
        <div className="stage" role="img" aria-label="The Zebraish zebra, built as far as the project is">
          <video ref={film} src="/zb/site/track.mp4" muted playsInline preload="auto" aria-hidden="true" />
        </div>
        <div className="copy" style={{ ...wrap, position: "relative", zIndex: 4, minHeight: "max(640px, 54vw)", paddingTop: "clamp(120px, 11vw, 176px)", paddingBottom: 48 }}>
          {loading ? (
            <h1 role="status" style={{ ...h1, fontSize: "clamp(44px, 5.2vw, 84px)", maxWidth: 460 }}>
              Finding your project…
            </h1>
          ) : view && o ? (
            <div style={{ maxWidth: 560, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22 }}>
              <p style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
                <span>{o.project_code}</span>, <span>{kind}</span>. <span>{STATUS[o.status] ?? o.status}</span>
              </p>
              <h1 style={{ ...h1, fontSize: "clamp(44px, 5.2vw, 84px)" }}>{big}</h1>
              <p aria-live="polite" style={{ margin: 0, maxWidth: "30ch", minHeight: 58, fontSize: 21, lineHeight: 1.4, fontWeight: 500 }}>
                {say}
              </p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span style={{ fontSize: "clamp(72px, 9vw, 140px)", fontWeight: 900, fontStretch: "118%", letterSpacing: "-.04em", lineHeight: 0.9 }}>{pct}%</span>
                <span style={{ fontSize: 19, fontWeight: 700 }}>built</span>
              </div>
            </div>
          ) : (
            <Lookup
              start={linkError}
              onFound={open}
              onExample={() => {
                setToken(null);
                setLook(-1);
                setView(EXAMPLE);
                window.scrollTo(0, 0);
              }}
            />
          )}
        </div>
      </section>
      {view && stages.length ? (
        <section aria-label="Stages" style={{ background: INK, color: PAPER }}>
          <div style={{ ...wrap, paddingTop: "clamp(56px, 6vw, 96px)", paddingBottom: "clamp(56px, 6vw, 96px)", display: "flex", flexDirection: "column", gap: "clamp(36px, 4vw, 60px)" }}>
            <h2 className="hd" style={{ ...h1, fontSize: "clamp(46px, 7.2vw, 104px)", fontStretch: "100%", lineHeight: 0.98 }}>
              It earns its stripes.
            </h2>
            <div className="stgs" style={{ display: "flex", gap: 4 }}>
              {stages.map((s, i) => {
                const live = i === now && !finished;
                const see = () => setLook(i);
                return (
                  <button
                    key={s.stage_order}
                    type="button"
                    className="stg"
                    onMouseEnter={see}
                    onFocus={see}
                    onClick={see}
                    aria-pressed={i === at}
                    data-now={live}
                    style={{ "--c": live ? "#ffd43a" : s.status === "complete" ? PAPER : "#2b2c2f", color: s.status === "not_started" && !live ? "#b9bcbe" : PAPER } as React.CSSProperties}
                  >
                    <svg aria-hidden="true" viewBox="0 0 100 300" preserveAspectRatio="none">
                      <path d={STRIPE[i % 3]} />
                    </svg>
                    <b>{s.stage_label}</b>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}
      {view && o ? (
        <section style={{ background: PAPER, color: INK }}>
          <div style={{ ...wrap, paddingTop: "clamp(56px, 7vw, 110px)", paddingBottom: "clamp(64px, 8vw, 120px)", display: "flex", flexWrap: "wrap", gap: "56px 7%" }}>
            <div style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: 40 }}>
              {token ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
                  <h2 style={h2}>{o.price_confirmed ? "Final price" : "Your price"}</h2>
                  <span style={{ fontSize: o.price_confirmed && o.price ? "clamp(76px, 8.5vw, 130px)" : "clamp(56px, 6vw, 92px)", fontWeight: 900, lineHeight: 0.9, letterSpacing: "-.04em" }}>
                    {o.price_confirmed && o.price ? money(Number(o.price), lang, o.currency) : "Coming up"}
                  </span>
                  <span style={{ fontSize: 18, lineHeight: 1.5 }}>{o.price_confirmed ? "Confirmed after review." : "We're reviewing your brief. We'll text you the final price, usually within 48 hours."}</span>
                  {o.payable && token ? (
                    <a className="cta" href={`/start/pay?token=${encodeURIComponent(token)}`} style={{ ...pill("#36d49a", INK), marginTop: 14 }}>
                      {es ? "Pagar" : "Pay"} {o.price ? money(Number(o.price), lang, o.currency) : ""}
                    </a>
                  ) : null}
                </div>
              ) : null}
              {cfg.idea || picks.length ? (
                <div style={{ borderTop: `2px solid ${INK}`, paddingTop: 22 }}>
                  <h2 style={{ ...h2, marginBottom: 10 }}>Your brief</h2>
                  {cfg.idea ? <p style={{ margin: 0, fontSize: 18, lineHeight: 1.6 }}>{String(cfg.idea)}</p> : null}
                  {picks.length ? (
                    <ul style={{ margin: "14px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 8, fontSize: 17, lineHeight: 1.45 }}>
                      {picks.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : null}
            </div>
            <Messages view={view} token={token} onSent={(messages) => setView({ ...view, messages })}>
              <button
                type="button"
                onClick={() => {
                  if (token) rememberToken(null);
                  setToken(null);
                  setView(null);
                  setLinkError("");
                  window.scrollTo(0, 0);
                }}
                style={{ ...textButton(), alignSelf: "flex-start" }}
              >
                Track another project
              </button>
            </Messages>
          </div>
        </section>
      ) : null}
      <Footer />
    </div>,
    lang,
  );
}
