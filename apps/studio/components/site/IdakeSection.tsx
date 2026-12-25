"use client";

// Idake, our own concept headphones, live: they turn and change colour by themselves until someone taps them.
// Then the visitor can turn them, pick a colour, take them apart and ask each part what it does.
// They run on their own site and are shown here in a frame, which loads as the visitor gets near it.
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { INK, PAPER, wrap } from "./ui";

export const IDAKE = "https://zebraish-3d-headphones.vercel.app";

export function IdakeSection() {
  const { lang } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);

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
      if (e.origin !== IDAKE || e.source !== frame.current?.contentWindow) return;
      // "failed" means this device can't draw them live; the frame then shows pictures, and the colours still work.
      if (e.data?.idake === "ready" || e.data?.idake === "failed") setReady(true);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);

  // If the frame never answers, the picture stays, without the waiting sign.
  useEffect(() => {
    if (!near || ready) return;
    const wait = setTimeout(() => setLate(true), 30_000);
    return () => clearTimeout(wait);
  }, [near, ready]);

  return translateTree(
    <section id="headphones" aria-label="Idake headphones" style={{ background: INK, color: PAPER }}>
      <div style={{ ...wrap, paddingBottom: "clamp(72px, 9vw, 130px)", display: "flex", flexDirection: "column", gap: "clamp(28px, 4vw, 56px)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px 48px" }}>
          <h2 className="hd" style={{ margin: 0, fontSize: "clamp(46px, 7.2vw, 104px)", fontWeight: 900, fontStretch: "100%", lineHeight: 0.98, letterSpacing: "-.03em", wordSpacing: ".06em" }}>
            Look inside.
          </h2>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
            <p style={{ margin: 0, maxWidth: "34ch", fontSize: "21px", lineHeight: 1.4, fontWeight: 600 }}>
              Headphones we designed ourselves. Tap them, change the colour, take them to pieces.
            </p>
            <a className="fl" href={IDAKE} target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, color: PAPER, fontSize: 17, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 5 }}>
              Fly through them, with sound
            </a>
          </div>
        </div>
        <div className="istand" ref={box}>
          {near ? <iframe ref={frame} src={`${IDAKE}/play${lang === "es" ? "?lang=es" : ""}`} title="Idake headphones in live 3D. Tap to turn them, change the colour or take them apart." /> : null}
          <div className="iwait" role="status" data-gone={ready}>
            {ready || late ? null : <span>Warming up</span>}
          </div>
        </div>
      </div>
    </section>,
    lang,
  );
}
