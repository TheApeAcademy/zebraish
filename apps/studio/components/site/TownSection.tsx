"use client";

// Champ Town, the 3D world we built for CHAMPZZ: the town itself to spin, or a short film.
// The live town shows first. It loads as the visitor gets near it, never with the page itself.
// If a device can't show it, or it takes too long, the film takes its place.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { INK, PAPER, wrap } from "./ui";

const TOWN = "https://champzz.vercel.app";

export function TownSection() {
  const { lang } = useLanguage();
  const film = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [live, setLive] = useState(true);
  const [near, setNear] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const slab = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = film.current;
    if (live || !v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) paused.current = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !paused.current) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [live]);

  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  // The glass itself (lib/fx/glass.js). Without WebGL a plain CSS pane stays.
  useEffect(() => {
    if (!near) return;
    let end: (() => void) | undefined, gone = false;
    import("@/lib/fx/glass.js")
      .then((m) => {
        if (!gone && section.current && slab.current && frame.current) end = m.mountGlass(section.current, slab.current, frame.current, "/zb/assets/champ-town.webp");
      })
      .catch(() => undefined);
    return () => {
      gone = true;
      end?.();
    };
  }, [near]);

  useEffect(() => {
    if (!live) return;
    const hear = (e: MessageEvent) => {
      if (e.origin !== TOWN) return;
      if (e.data?.champTown === "ready") setReady(true);
      if (e.data?.champTown === "failed") setLive(false);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [live]);

  useEffect(() => {
    if (!live || !near || ready) return;
    const late = setTimeout(() => setLive(false), 40_000);
    return () => clearTimeout(late);
  }, [live, near, ready]);

  const toggle = () => {
    const v = film.current;
    if (!v) return;
    paused.current = !v.paused;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };
  const show = (on: boolean) => {
    setReady(false);
    setLive(on);
  };
  const mat = { "--mb": PAPER, "--mf": INK } as CSSProperties;

  return translateTree(
    <section className="glassy" ref={section} aria-label="Champ Town" style={{ background: INK, color: PAPER }}>
        <div className="glass" ref={slab}>
          <div style={{ ...wrap, display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px 48px" }}>
            <h2 className="hd" style={{ margin: 0, fontSize: "clamp(46px, 7.2vw, 104px)", fontWeight: 900, fontStretch: "100%", lineHeight: 0.98, letterSpacing: "-.03em", wordSpacing: ".06em" }}>
              We built
              <br />
              a whole town.
            </h2>
            <p style={{ margin: 0, maxWidth: "30ch", fontSize: "21px", lineHeight: 1.4, fontWeight: 600 }}>
              Champ Town is a 3D world where children read, play and learn. Take it for a spin, or watch the film.
            </p>
          </div>
          <div style={{ ...wrap, display: "flex", flexWrap: "wrap", gap: "16px 18px", alignItems: "center" }}>
            <div role="group" aria-label="Film or live 3D" style={{ display: "flex", flexWrap: "wrap", gap: "16px 18px" }}>
              <button className="mat" data-b3="1" type="button" aria-pressed={live} style={mat} onClick={() => show(true)}>
                Spin it
              </button>
              <button className="mat" data-b3="1" type="button" aria-pressed={!live} style={mat} onClick={() => show(false)}>
                Watch it
              </button>
            </div>
            <a className="fl" href={`${TOWN}/tour`} target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", minHeight: 52, color: PAPER, fontSize: 17, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 5 }}>
              Walk around inside
            </a>
          </div>
          <div className="town" ref={frame}>
            {live ? (
              <>
                {near ? <iframe src={`${TOWN}/look`} title="Champ Town in live 3D. Drag to spin it." allow="fullscreen" /> : null}
                {ready ? null : (
                  <div className="townwait" role="status">
                    <span>Building the town</span>
                  </div>
                )}
              </>
            ) : (
              <>
                <video
                  ref={film}
                  poster="/zb/assets/champ-town.webp"
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label="A 15-second film of Champ Town: the streets, a house, Noah’s ark, the Red Sea and a campfire"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                >
                  <source src="/zb/assets/champ-town-small.mp4" type="video/mp4" media="(max-width: 760px)" />
                  <source src="/zb/assets/champ-town.mp4" type="video/mp4" />
                </video>
                <button className="townplay" type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
                  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
                    <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>
    </section>,
    lang,
  );
}
