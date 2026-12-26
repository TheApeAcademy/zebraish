"use client";

// Champ Town, the 3D world we built for CHAMPZZ: the town itself to spin, or a short film.
// The live town shows first. It starts loading right after the page itself; until it stands, a still of the same view does.
// If a device can't show it, or it takes too long, the film takes its place.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { INK, PAPER } from "./ui";

const TOWN = "https://champzz.vercel.app";

export function TownSection() {
  const { lang } = useLanguage();
  const film = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [live, setLive] = useState(true);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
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

  // Start building the town as soon as the page itself is up, so it is standing before anyone scrolls to it.
  // On a data saver it waits until the visitor is close.
  useEffect(() => {
    const box = frame.current;
    if (!box) return;
    const thrifty = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setNear(true), 300);
    };
    if (!thrifty) {
      if (document.readyState === "complete") start();
      else addEventListener("load", start, { once: true });
    }
    const close = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "900px 0px" });
    const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    close.observe(box);
    view.observe(box);
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
      close.disconnect();
      view.disconnect();
    };
  }, []);

  // The glass bends the live town at its edges (lib/fx/glass.js). Elsewhere a plain clear pane stays.
  useEffect(() => {
    if (!near) return;
    let end: (() => void) | undefined, gone = false;
    import("@/lib/fx/glass.js")
      .then((m) => {
        if (!gone && card.current) end = m.mountGlass(card.current);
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
    if (!live || !near || !seen || ready) return;
    const late = setTimeout(() => setLive(false), 40_000);
    return () => clearTimeout(late);
  }, [live, near, seen, ready]);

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
    <section className="townfull" aria-label="Champ Town" style={{ background: INK, color: PAPER }}>
      <div className="town" ref={frame}>
        {live ? (
          <>
            {near ? <iframe src={`${TOWN}/look`} title="Champ Town in live 3D. Drag to spin it." allow="fullscreen" /> : null}
            <div className="townwait" data-gone={ready} />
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
      <div className="glass" ref={card}>
        <div>
          <h2>We built a whole town.</h2>
          <p>Champ Town is a 3D world where children read, play and learn.</p>
        </div>
        <div className="gkeys">
          <div role="group" aria-label="Film or live 3D">
            <button className="mat" data-b3="1" type="button" aria-pressed={live} style={mat} onClick={() => show(true)}>
              Spin it
            </button>
            <button className="mat" data-b3="1" type="button" aria-pressed={!live} style={mat} onClick={() => show(false)}>
              Watch it
            </button>
          </div>
          <a className="fl" href={`${TOWN}/tour`} target="_blank" rel="noopener">
            Walk around inside
          </a>
        </div>
      </div>
    </section>,
    lang,
  );
}
