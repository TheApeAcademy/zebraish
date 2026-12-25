"use client";

// Malik's Aroma: the bottle film, the site screen by screen, and the way in.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { Footer, Header, useEffects } from "./frame";
import { INK, PAPER, h1, page, pill, wrap } from "./ui";

const LIVE = "https://malikaroma.vercel.app";
const GOLD = "#d9b23a";
const SHOTS = [
  ["ember", "Scroll, and the burner lifts its lid and lights."],
  ["mufasa", "Each signature lands with what it smells of."],
  ["dial", "All 44 oils on one dial. Spin it to find yours."],
  ["pick", "The bottle is live 3D. Turn it any way up and the oil finds its level."],
  ["gold", "Every name gets the whole screen."],
  ["price", "One price, said once."],
];
const big: CSSProperties = { ...h1, fontSize: "clamp(42px, 6.4vw, 92px)", lineHeight: 0.98 };
const pic: CSSProperties = { display: "block", width: "100%", height: "auto", borderRadius: "clamp(14px,1.6vw,26px)" };

export function MaliksPage() {
  const { lang } = useLanguage();
  const root = useEffects();
  const film = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) paused.current = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !paused.current) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.3 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = film.current;
    if (!v) return;
    paused.current = !v.paused;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };

  return translateTree(
    <div className="z" ref={root} style={{ ...page, background: INK, color: PAPER }}>
      <Header dark />
      <section style={{ ...wrap, paddingTop: "clamp(140px, 14vw, 210px)", paddingBottom: "clamp(40px, 5vw, 72px)", display: "flex", flexDirection: "column", gap: "clamp(28px, 3.4vw, 48px)" }}>
        <h1 style={{ ...h1, fontSize: "clamp(56px, 13.4vw, 200px)", fontStretch: "112%", lineHeight: 0.86, letterSpacing: "-.045em" }}>
          MALIK’S
          <br />
          AROMA
        </h1>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "24px 48px" }}>
          <p style={{ margin: 0, maxWidth: "36ch", fontSize: 21, lineHeight: 1.45, fontWeight: 500 }}>
            A London house of 44 oud oils. We modelled the bottle, then built the whole site around it.
          </p>
          <a href={LIVE} target="_blank" rel="noopener" style={pill(GOLD, INK)}>
            Open the live site
          </a>
        </div>
      </section>
      <section aria-label="The bottle" style={{ ...wrap, paddingBottom: "clamp(72px, 9vw, 130px)" }}>
        <div className="mbottle">
          <div className="mfilm">
            <video
              ref={film}
              src="/zb/work/malik-bottle.mp4"
              poster="/zb/work/malik-film.webp"
              muted
              loop
              playsInline
              preload="none"
              aria-label="An 11-second film of the bottle: the patterned gold cap up close, the crown on the back and a full turn"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
            <button className="townplay" type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
                <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} />
              </svg>
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "clamp(32px, 4vw, 64px)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <h2 className="hd" style={big}>
                First,
                <br />
                the bottle.
              </h2>
              <p style={{ margin: 0, maxWidth: "40ch", fontSize: 19, lineHeight: 1.5 }}>
                Built in 3D from photos of the real one: eight-sided glass, a patterned gold cap, and oil that bends the light behind it.
              </p>
            </div>
            <img src="/zb/work/malik-cap.webp" alt="The gold cap up close, covered in a raised pattern" width={1500} height={1875} loading="lazy" style={pic} />
          </div>
        </div>
      </section>
      <section aria-label="The site" style={{ background: PAPER, color: INK }}>
        <div style={{ ...wrap, paddingTop: "clamp(72px, 9vw, 130px)", paddingBottom: "clamp(72px, 9vw, 130px)" }}>
          <h2 className="hd" style={{ ...big, marginBottom: "clamp(36px, 5vw, 72px)" }}>
            Then, the site.
          </h2>
          <div className="mshots">
            {SHOTS.map(([id, text]) => (
              <figure key={id} style={{ margin: 0 }}>
                <img src={`/zb/work/malik-${id}.webp`} alt="" width={2000} height={1250} loading="lazy" style={pic} />
                <figcaption style={{ marginTop: 16, maxWidth: "44ch", fontSize: 18, lineHeight: 1.45, fontWeight: 600 }}>{text}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section aria-label="Start a project" style={{ background: GOLD, color: INK }}>
        <div style={{ ...wrap, paddingTop: "clamp(80px, 10vw, 150px)", paddingBottom: "clamp(80px, 10vw, 150px)", display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "36px 48px" }}>
          <h2 className="hd" style={{ ...h1, fontSize: "clamp(52px, 9.6vw, 144px)", lineHeight: 0.9 }}>
            Got a product?
          </h2>
          <a href="/start" style={pill()}>
            Start a project
          </a>
        </div>
      </section>
      <Footer />
    </div>,
    lang,
  );
}
