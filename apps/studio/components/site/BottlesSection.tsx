"use client";

// Malik's three bottles, live: one in front to turn, two behind to swap in, and the film beside them.
// The bottles run on Malik's own site and are shown here in a frame. They load as the visitor gets near.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { BottleFilm } from "./BottleFilm";
import { INK, PAPER, wrap } from "./ui";

export const MALIK = "https://malikaroma.vercel.app";
const BOTTLES = ["Oud oil", "Tall spray", "Small spray"];

export function BottlesSection() {
  const { lang } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.origin !== MALIK || e.source !== frame.current?.contentWindow) return;
      // "failed" means this device can't draw them live; the frame then shows pictures, which still swap.
      if (e.data?.malik === "ready" || e.data?.malik === "failed") setReady(true);
      if (e.data?.malik === "front" && BOTTLES[e.data.i]) setFront(e.data.i);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);

  // If the frame never answers, the picture of all three stays, without the waiting sign.
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!near || ready) return;
    const wait = setTimeout(() => setLate(true), 30_000);
    return () => clearTimeout(wait);
  }, [near, ready]);

  const show = (i: number) => {
    setFront(i);
    frame.current?.contentWindow?.postMessage({ malik: "show", i }, MALIK);
  };
  const mat = { "--mb": PAPER, "--mf": INK } as CSSProperties;

  return translateTree(
    <section id="bottles" aria-label="Malik’s Aroma bottles" style={{ background: INK, color: PAPER }}>
      <div style={{ ...wrap, paddingTop: "clamp(72px, 9vw, 130px)", paddingBottom: "clamp(72px, 9vw, 130px)", display: "flex", flexDirection: "column", gap: "clamp(28px, 4vw, 56px)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px 48px" }}>
          <h2 className="hd" style={{ margin: 0, fontSize: "clamp(46px, 7.2vw, 104px)", fontWeight: 900, fontStretch: "100%", lineHeight: 0.98, letterSpacing: "-.03em", wordSpacing: ".06em" }}>
            Pick one up.
          </h2>
          <p style={{ margin: 0, maxWidth: "32ch", fontSize: "21px", lineHeight: 1.4, fontWeight: 600 }}>
            Three perfume bottles for Malik’s Aroma. Turn one upside down and watch the oil find its level.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 18px", alignItems: "center" }}>
          <div role="group" aria-label="Which bottle" style={{ display: "flex", flexWrap: "wrap", gap: "16px 18px" }}>
            {BOTTLES.map((name, i) => (
              <button key={name} className="mat" data-b3="1" type="button" aria-pressed={front === i} style={mat} onClick={() => show(i)}>
                {name}
              </button>
            ))}
          </div>
          <a className="fl" href="/work/maliks-aroma" style={{ display: "inline-flex", alignItems: "center", minHeight: 52, color: PAPER, fontSize: 17, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 5 }}>
            See the whole project
          </a>
        </div>
        <div className="mstage">
          <div className="mstand" ref={box}>
            {near ? <iframe ref={frame} src={`${MALIK}/play/bottles`} title="Three perfume bottles in live 3D. Drag to turn one." /> : null}
            <div className="mwait" role="status" data-gone={ready}>
              {ready || late ? null : <span>Pouring the oil</span>}
            </div>
          </div>
          <BottleFilm />
        </div>
      </div>
    </section>,
    lang,
  );
}
