"use client";

// Start a project: pick what it is, size it with the real price catalogue, tell us the idea.
// The estimate comes from lib/catalogue and the brief is saved like before; the final price is confirmed by hand.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Answers, CatalogueStep, QuoteResult } from "@zebraish/lib/catalogue/types";
import { CONTACT, whatsappUrl } from "@zebraish/lib/contact";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { logActivityEvent } from "@/lib/actions/activity";
import { saveProjectConfiguration } from "@/lib/actions/configurator";
import { FLAT_BASE_PRICES } from "@/lib/catalogue/catalogue";
import { calculateProject, getProjectType, getVisibleSteps } from "@/lib/catalogue/engine";
import { describeSelections } from "@/lib/catalogue/describe";
import { GRADES, gradeProject } from "@/lib/catalogue/grade";
import { gradeNameEs } from "@/lib/zebraish/es";
import { tr, translateTree } from "@/lib/zebraish/i18n";
import { useEffects } from "./frame";
import { STRIPES } from "./stripes";
import { field, h1, INK, money, page, PAPER, pill, rememberToken, textButton, wrap } from "./ui";

type Phase = "path" | "kind" | "details" | "idea" | "done";

const KINDS: { id: string; name: string }[] = [
  { id: "website", name: "Website" },
  { id: "ecommerce", name: "Online store" },
  { id: "web_app", name: "Web app" },
  { id: "mobile_app", name: "Mobile app" },
  { id: "ai_application", name: "AI product" },
  { id: "ai_agent", name: "AI agent" },
  { id: "saas", name: "Subscription software" },
  { id: "custom_software", name: "Custom software" },
  { id: "automation", name: "Automation" },
  { id: "api_backend", name: "API or backend" },
  { id: "branding", name: "Branding" },
  { id: "marketing", name: "Marketing" },
];
const WORLDS = ["A product you can turn", "A story that moves", "A world to walk through", "A launch to share", "Something else"];
const CHANNELS = [
  { id: "whatsapp", name: "WhatsApp", label: "Your WhatsApp number", hint: "+234 802 123 4567" },
  { id: "email", name: "Email", label: "Your email", hint: "you@brand.com" },
] as const;

/** Lowest price a kind can start at. */
function startsAt(type: string) {
  const flat = FLAT_BASE_PRICES[type];
  if (flat !== undefined) return flat;
  const base = getVisibleSteps(type, {}).find((s) => s.role === "base");
  const prices = base?.options?.map((o) => o.price ?? 0).filter(Boolean) ?? [];
  return prices.length ? Math.min(...prices) : 0;
}

const NO_QUOTE: QuoteResult = { lines: [], subtotal: 0, complexityMultiplier: 1, deliveryMultiplier: 1, total: 0, requiresCustomQuote: true };

function answered(step: CatalogueStep, v: Answers[string]) {
  if (Array.isArray(v)) return v.length;
  if (typeof v === "number") return v > 0 ? 1 : 0;
  return typeof v === "string" && v.trim() ? 1 : 0;
}

export function StartPage({ type }: { type?: string }) {
  const { lang } = useLanguage();
  const es = lang === "es";
  const root = useEffects();
  const known = type && type !== "3d" && getProjectType(type) ? type : null;
  const [phase, setPhase] = useState<Phase>(known ? "details" : type === "3d" ? "kind" : "path");
  const [is3d, setIs3d] = useState(type === "3d");
  const [kind, setKind] = useState<string | null>(known);
  const [world, setWorld] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [idea, setIdea] = useState("");
  const [name, setName] = useState("");
  const [channel, setChannel] = useState(0);
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ code: string; token: string } | null>(null);
  const session = useRef("");
  const title = useRef<HTMLHeadingElement>(null);

  // Each step starts at its top, with the heading focused for screen readers.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [phase]);

  const log = (event: Parameters<typeof logActivityEvent>[0], metadata: Record<string, unknown>, projectId?: string) => {
    session.current ||= crypto.randomUUID?.() ?? String(Date.now());
    void logActivityEvent(event, { sessionId: session.current, projectId, metadata: { ...metadata, source: "builder" } });
  };

  const steps = useMemo(() => (kind && !is3d ? getVisibleSteps(kind, answers) : []), [kind, is3d, answers]);
  const quote = useMemo(() => (kind && !is3d ? calculateProject(kind, answers) : NO_QUOTE), [kind, is3d, answers]);
  const priced = quote.total > 0;
  // A 3D world is scoped on a call, so it always carries the top grade.
  const grade = is3d ? GRADES[4] : gradeProject(quote, answers);
  const kindName = is3d ? "3D world" : (KINDS.find((k) => k.id === kind)?.name ?? "");

  const dark = is3d && phase !== "path";
  const fg = dark ? PAPER : INK;
  const bg = dark ? INK : PAPER;
  const pct = { path: 6, kind: 32, details: 58, idea: 82, done: 100 }[phase];
  const main = steps[0];
  const stop = saving || (phase === "kind" && (is3d ? world === null : !kind)) || (phase === "details" && !!main && !main.optional && main.type === "single" && !answered(main, answers[main.id]));

  const answer = (id: string, v: Answers[string]) => {
    setError("");
    setAnswers((a) => ({ ...a, [id]: v }));
  };
  const pickKind = (id: string) => {
    if (id === kind) return;
    setKind(id);
    setAnswers({});
  };

  const back = () => {
    setError("");
    setPhase(phase === "idea" ? (is3d ? "kind" : "details") : phase === "details" ? "kind" : "path");
  };
  const next = () => {
    if (stop) return;
    setError("");
    if (phase === "kind") {
      log("configurator_started", { project_type: is3d ? "3d" : kind });
      setPhase(is3d ? "idea" : "details");
    } else if (phase === "details") {
      log("configurator_details_reached", { project_type: kind });
      setPhase("idea");
    } else void send();
  };

  const ch = CHANNELS[channel];
  const send = async () => {
    const h = handle.trim();
    if (!name.trim()) return setError("Add your name so we know who to reply to.");
    if (channel === 1 ? !/^\S+@\S+\.\S+$/.test(h) : h.replace(/\D/g, "").length < 7) return setError(channel === 1 ? "Check your email address." : "Check your WhatsApp number.");
    setSaving(true);
    const contact = `${ch.name}: ${h}`;
    const picks = is3d ? [WORLDS[world ?? 4]] : describeSelections(kind!, answers);
    // 3D worlds are saved as websites (the tracker's stages are the same) and flagged as 3D.
    const res = await saveProjectConfiguration({
      accessToken: null,
      clientName: name.trim(),
      clientContact: contact,
      projectType: is3d ? "website" : kind!,
      answers: {
        ...(is3d ? { experience: "3d", world: WORLDS[world ?? 4] } : answers),
        source: "builder",
        idea: idea.trim() || undefined,
        grade: grade.code,
        grade_name: grade.name,
        contact_channel: ch.id,
        contact_handle: h,
        email: channel === 1 ? h : undefined,
        price_status: "initial_estimate",
        initial_estimate: quote.total,
      },
      quotedPrice: quote.total,
      currency: "EUR",
      quote,
      notifyDetails: [
        `Building: ${kindName}`,
        `Grade: ${grade.code} ${grade.name}`,
        priced ? `Initial estimate: ${money(quote.total, "en")}` : "Price: to be quoted by hand",
        `Reply on ${contact}`,
        ...(idea.trim() ? [`Idea: ${idea.trim()}`] : []),
        ...picks,
      ],
    }).catch(() => ({ ok: false as const, error: "network" }));
    setSaving(false);
    if (!res.ok) return setError("We couldn’t save your project. Try again, or message us on WhatsApp.");
    setSaved({ code: res.projectCode, token: res.accessToken });
    rememberToken(res.accessToken);
    log("configurator_submitted", { project_type: is3d ? "3d" : kind, quoted_price: quote.total, grade: grade.code }, res.projectId);
    setPhase("done");
  };

  // The client can also send us the brief themselves, in their language.
  const message = () =>
    [
      `${es ? "Nuevo proyecto Zebraish" : "New Zebraish project"} ${saved?.code ?? ""}`.trim(),
      `${es ? "Nombre" : "Name"}: ${name.trim()}`,
      `${es ? "Proyecto" : "Building"}: ${tr(kindName, lang)}`,
      priced ? `${es ? "Estimación inicial" : "Initial estimate"}: ${money(quote.total, lang)} (${grade.code} ${es ? gradeNameEs(grade.name) : grade.name})` : "",
      idea.trim() ? `${es ? "Idea" : "Idea"}: ${idea.trim()}` : "",
      ...(is3d ? [`- ${tr(WORLDS[world ?? 4], lang)}`] : describeSelections(kind ?? "", answers, lang).map((l) => `- ${l}`)),
    ]
      .filter(Boolean)
      .join("\n");

  const head = (t: React.ReactNode, size = "clamp(44px, 6.4vw, 92px)") => (
    <h1 ref={title} tabIndex={-1} style={{ ...h1, fontSize: size, outline: "none" }}>
      {t}
    </h1>
  );
  const body: React.CSSProperties = { ...wrap, flex: 1, paddingTop: 48, paddingBottom: 48, display: "flex", flexDirection: "column", gap: 36 };
  const tile = (key: string, label: string, price: string, on: boolean, pick: () => void) => (
    <button
      key={key}
      type="button"
      onClick={pick}
      aria-pressed={on}
      style={{ minHeight: 84, boxSizing: "border-box", padding: "16px 20px", border: `2px solid ${fg}`, borderRadius: 0, background: on ? fg : "transparent", color: on ? bg : fg, font: "inherit", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, cursor: "pointer" }}
    >
      <span style={{ fontSize: 21, fontWeight: 800, letterSpacing: "-.01em" }}>{label}</span>
      <span style={{ fontSize: 16, fontWeight: 600, whiteSpace: "nowrap" }}>{price}</span>
    </button>
  );
  const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 12 };

  const options = (s: CatalogueStep) => {
    const v = answers[s.id];
    if (s.type === "number") {
      const n = typeof v === "number" ? v : 0;
      const set = (x: number) => answer(s.id, Math.min(s.max ?? 999, Math.max(s.min ?? 0, x)));
      const round: React.CSSProperties = { width: 56, height: 56, borderRadius: 99, border: `2px solid ${fg}`, background: "transparent", color: fg, font: "inherit", fontSize: 26, fontWeight: 700, cursor: "pointer" };
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <button type="button" aria-label="Less" onClick={() => set(n - 1)} style={round}>
            −
          </button>
          <span aria-live="polite" style={{ minWidth: 56, textAlign: "center", fontSize: 40, fontWeight: 900 }}>
            {n}
          </span>
          <button type="button" aria-label="More" onClick={() => set(n + 1)} style={round}>
            +
          </button>
          {s.pricePerUnit ? <span style={{ fontSize: 16, fontWeight: 600 }}>{es ? `${money(s.pricePerUnit, lang)} cada una` : `${money(s.pricePerUnit, lang)} each`}</span> : null}
        </div>
      );
    }
    if (s.type === "text")
      return (
        <textarea
          rows={3}
          aria-label={(es && s.questionEs) || s.question}
          value={typeof v === "string" ? v : ""}
          onChange={(e) => answer(s.id, e.target.value)}
          placeholder="Links, references, special features"
          style={{ boxSizing: "border-box", width: "100%", padding: "16px 18px", border: `2px solid ${fg}`, borderRadius: 0, background: "transparent", color: fg, font: "inherit", fontSize: 19, lineHeight: 1.4, resize: "vertical" }}
        />
      );
    const many = s.type === "multi";
    const on = many ? (Array.isArray(v) ? v : []) : typeof v === "string" ? [v] : [];
    return (
      <div role="group" aria-label={(es && s.questionEs) || s.question} style={grid}>
        {s.options?.map((o) =>
          tile(o.id, (es && o.labelEs) || o.label, o.included ? "Included" : o.price ? (s.role === "base" ? "" : "+") + money(o.price, lang) : o.multiplier && o.multiplier !== 1 ? `×${o.multiplier}` : "", on.includes(o.id), () =>
            answer(s.id, many ? (on.includes(o.id) ? on.filter((x) => x !== o.id) : [...on, o.id]) : !many && on.includes(o.id) && s.optional ? undefined : o.id),
          ),
        )}
      </div>
    );
  };

  const from = kind ? startsAt(kind) : startsAt("website");
  const sizing = phase === "details" || phase === "idea";
  const total = is3d ? tr("Quoted", lang) : sizing && priced && !stop ? money(quote.total, lang) : `${es ? "Desde" : "From"} ${money(from, lang)}`;
  const half: React.CSSProperties = { position: "relative", overflow: "hidden", flex: "1 1 340px", minHeight: 340, boxSizing: "border-box", padding: "clamp(24px, 4.4vw, 64px)", border: 0, font: "inherit", textAlign: "left", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 32, cursor: "pointer" };
  const halfTitle: React.CSSProperties = { position: "relative", fontSize: "clamp(56px, 7.4vw, 108px)", fontWeight: 900, lineHeight: 0.9, letterSpacing: "-.03em", wordSpacing: ".06em" };

  return translateTree(
    <div ref={root} className="z" style={{ ...page, minHeight: "100svh", background: bg, color: fg, display: "flex", flexDirection: "column", transition: "background .5s, color .5s", "--fg": fg } as React.CSSProperties}>
      <header style={{ ...wrap, paddingTop: 18, paddingBottom: 18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
        <a href="/" aria-label="Zebraish home" style={{ display: "flex", padding: "8px 0" }}>
          <img src="/zb/site/wordmark.png" alt="Zebraish" style={{ display: "block", height: 34, width: "auto", filter: dark ? "none" : "invert(1)" }} />
        </a>
        <a href="/" className="nl" style={{ color: "inherit", textDecoration: "none", fontSize: 17, fontWeight: 700, padding: "12px 0" }}>
          Close
        </a>
      </header>
      <div role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} style={{ height: 28, background: dark ? "#1c1d1f" : "#dfe1e2", overflow: "hidden" }}>
        <div style={{ height: "100%", clipPath: `inset(0 ${100 - pct}% 0 0)`, transition: "clip-path .6s cubic-bezier(.2,.8,.2,1)", background: bg }}>
          <svg aria-hidden="true" viewBox="0 0 2160 80" preserveAspectRatio="xMinYMid slice" style={{ display: "block", width: "100%", height: "100%" }}>
            <g fill={fg}>
              <path id="start-stripes" d={STRIPES} />
              <use href="#start-stripes" x="720" />
              <use href="#start-stripes" x="1440" />
            </g>
          </svg>
        </div>
      </div>

      {phase === "path" ? (
        <>
          <div style={{ ...wrap, paddingTop: 48, paddingBottom: 36 }}>{head("What are we making?")}</div>
          <div style={{ flex: 1, display: "flex", flexWrap: "wrap", borderTop: `2px solid ${INK}` }}>
            <button
              type="button"
              className="half"
              onClick={() => {
                setIs3d(false);
                setPhase("kind");
              }}
              style={{ ...half, background: "#ffd43a", color: INK }}
            >
              <span style={{ ...halfTitle, fontStretch: "75%" }}>
                Website
                <br />
                or app
              </span>
              <span style={{ position: "relative", fontSize: 19, lineHeight: 1.45, fontWeight: 600, maxWidth: "28ch" }}>Clear prices, from €90. See your estimate as you choose.</span>
            </button>
            <button
              type="button"
              className="half"
              onClick={() => {
                setIs3d(true);
                setPhase("kind");
              }}
              style={{ ...half, background: INK, color: PAPER }}
            >
              <span
                data-turn="17"
                aria-hidden="true"
                style={{ backgroundImage: "url(/zb/site/turnsheet.webp)", backgroundSize: "600% 400%", backgroundPosition: "40% 33.33%", aspectRatio: "1", position: "absolute", right: "-9%", bottom: "-14%", height: "82%" }}
              />
              <span style={{ ...halfTitle, fontStretch: "125%" }}>
                {es ? "Mundo" : "3D"}
                <br />
                {es ? "3D" : "world"}
              </span>
              <span style={{ position: "relative", fontSize: 19, lineHeight: 1.45, fontWeight: 600, maxWidth: "12ch" }}>Bespoke, quoted per project.</span>
            </button>
          </div>
        </>
      ) : null}

      {phase === "kind" ? (
        <div style={body}>
          {head(is3d ? "What kind of world?" : "What do you need?")}
          <div role="group" aria-label="What you need" style={grid}>
            {is3d
              ? WORLDS.map((w, i) => tile(w, w, "", world === i, () => setWorld(i)))
              : KINDS.map((k) => tile(k.id, k.name, `${es ? "Desde" : "From"} ${money(startsAt(k.id), lang)}`, kind === k.id, () => pickKind(k.id)))}
          </div>
        </div>
      ) : null}

      {phase === "details" && main ? (
        <div style={body}>
          {head((es && main.questionEs) || main.question, "clamp(40px, 5.4vw, 78px)")}
          {options(main)}
          {steps.length > 1 ? (
            <div>
              <h2 style={{ margin: "12px 0 6px", fontSize: 28, fontWeight: 800, letterSpacing: "-.02em" }}>Anything extra?</h2>
              <p style={{ margin: "0 0 22px", fontSize: 18, lineHeight: 1.45 }}>Open what matters and the estimate gets closer. Skip the rest.</p>
              {steps.slice(1).map((s) => {
                const n = answered(s, answers[s.id]);
                return (
                  <details key={s.id} className="fold">
                    <summary>
                      <span>{(es && s.questionEs) || s.question}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        {n ? <span style={{ padding: "4px 12px", borderRadius: 99, background: fg, color: bg, fontSize: 15 }}>{s.type === "multi" ? String(n) : "Set"}</span> : null}
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="3">
                          <path d="M9 0v18M0 9h18" />
                        </svg>
                      </span>
                    </summary>
                    <div style={{ padding: "4px 0 30px", display: "flex", flexDirection: "column", gap: 16 }}>
                      {s.helper ? <p style={{ margin: 0, maxWidth: "60ch", fontSize: 17, lineHeight: 1.45 }}>{(es && s.helperEs) || s.helper}</p> : null}
                      {options(s)}
                    </div>
                  </details>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {phase === "idea" ? (
        <form
          id="start-idea"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
          style={{ ...body, gap: 32 }}
        >
          {head("Tell us the idea.")}
          <label style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 16, fontWeight: 700 }}>
            What is it, and who is it for?
            <textarea
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="An online store for my candles, for people buying gifts"
              style={{ boxSizing: "border-box", width: "100%", padding: "16px 18px", border: `2px solid ${fg}`, borderRadius: 0, background: "transparent", color: fg, font: "inherit", fontSize: 20, fontWeight: 500, lineHeight: 1.4, resize: "vertical" }}
            />
          </label>
          <div role="group" aria-label="Where should we reply?" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 16, fontWeight: 700, marginRight: 8 }}>Reply on</span>
            {CHANNELS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={channel === i}
                onClick={() => {
                  setChannel(i);
                  setHandle("");
                  setError("");
                }}
                style={{ minHeight: 48, padding: "0 22px", borderRadius: 999, border: `2px solid ${fg}`, background: channel === i ? fg : "transparent", color: channel === i ? bg : fg, font: "inherit", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "24px 40px" }}>
            <label style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 6, fontSize: 16, fontWeight: 700 }}>
              Your name
              <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada" style={field(fg)} />
            </label>
            <label style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 6, fontSize: 16, fontWeight: 700 }}>
              {ch.label}
              <input type={channel === 1 ? "email" : "tel"} autoComplete={channel === 1 ? "email" : "tel"} value={handle} onChange={(e) => setHandle(e.target.value)} placeholder={ch.hint} style={field(fg)} />
            </label>
          </div>
          <p role="alert" style={{ margin: 0, minHeight: 24, fontSize: 17, fontWeight: 700 }}>
            {error}
          </p>
        </form>
      ) : null}

      {phase === "done" && saved ? (
        <div style={{ ...body, justifyContent: "center", alignItems: "flex-start", gap: 32 }}>
          {head(
            <>
              Got it,
              <br />
              <span>{name.trim().split(/\s+/)[0]}.</span>
            </>,
            "clamp(60px, 10.5vw, 150px)",
          )}
          <p style={{ margin: 0, maxWidth: "42ch", fontSize: 21, lineHeight: 1.5, fontWeight: 500 }}>
            {es
              ? `${priced ? `Tu estimación es de ${money(quote.total, lang)}. ` : "Este lo presupuestamos a mano. "}Te respondemos por ${ch.name} en 48 horas con una dirección visual y un precio cerrado.`
              : `${priced ? `Your estimate is ${money(quote.total, lang)}. ` : "We price this one by hand. "}We reply on ${ch.name} within 48 hours with a visual direction and one flat price.`}
          </p>
          <p style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
            {es ? "El código de tu proyecto es" : "Your project code is"} {saved.code}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px 24px" }}>
            <a className="cta" href="/track" style={pill(fg, bg)}>
              Track your project
            </a>
            <a href={channel === 1 ? `mailto:${CONTACT.email}?subject=${encodeURIComponent(saved.code)}&body=${encodeURIComponent(message())}` : whatsappUrl(message())} target="_blank" rel="noopener" style={textButton(fg)}>
              {channel === 1 ? "Email it to us too" : "Send it on WhatsApp too"}
            </a>
            <a href="/" style={textButton(fg)}>
              Back to the site
            </a>
          </div>
        </div>
      ) : null}

      {phase !== "path" && phase !== "done" ? (
        <div style={{ position: "sticky", bottom: 0, zIndex: 5, background: bg, borderTop: `2px solid ${fg}`, transition: "background .5s" }}>
          <div style={{ ...wrap, paddingTop: 18, paddingBottom: 18, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "14px 32px" }}>
            <div aria-live="polite" style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 14px" }}>
              <span style={{ fontSize: "clamp(30px, 3.4vw, 44px)", fontWeight: 900, letterSpacing: "-.03em", wordSpacing: ".06em" }}>{total}</span>
              <span style={{ fontSize: 16, fontWeight: 500 }}>{is3d ? "One flat price, per project." : "Estimate. We confirm the final price."}</span>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" onClick={back} style={{ minHeight: 56, padding: "0 24px", border: 0, background: "transparent", color: fg, font: "inherit", fontSize: 17, fontWeight: 700, cursor: "pointer" }}>
                Back
              </button>
              <button
                type="button"
                className="cta"
                onClick={next}
                disabled={stop}
                style={{ minHeight: 56, padding: "0 32px", border: `2px solid ${fg}`, borderRadius: 999, background: stop ? "transparent" : fg, color: stop ? fg : bg, font: "inherit", fontSize: 17, fontWeight: 700, cursor: "pointer" }}
              >
                {saving ? "Sending…" : phase === "idea" ? "Send my project" : "Continue"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>,
    lang,
  );
}
