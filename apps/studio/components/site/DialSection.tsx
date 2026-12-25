"use client";

// The dial from Malik's site, all 44 oils. Scrolling the page turns it; so does dragging it, and then the page follows.
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { MALIK } from "./BottlesSection";

export function DialSection() {
  const { lang } = useLanguage();
  const run = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = run.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    let seeking = 0;
    const span = () => Math.max(1, el.offsetHeight - innerHeight);
    const send = () => {
      if (performance.now() < seeking) return; // the dial moved the page, so it already knows
      const p = -el.getBoundingClientRect().top / span();
      frame.current?.contentWindow?.postMessage({ malik: "scroll", p: Math.min(1, Math.max(0, p)) }, MALIK);
    };
    const hear = (e: MessageEvent) => {
      if (e.origin !== MALIK || e.source !== frame.current?.contentWindow) return;
      if (e.data?.malik === "ready") send();
      if (e.data?.malik === "seek" && Number.isFinite(e.data.p)) {
        seeking = performance.now() + 160;
        const p = Math.min(0.999, Math.max(0.001, e.data.p));
        scrollTo({ top: el.getBoundingClientRect().top + scrollY + span() * p, behavior: "instant" });
      }
    };
    addEventListener("scroll", send, { passive: true });
    addEventListener("message", hear);
    return () => {
      io.disconnect();
      removeEventListener("scroll", send);
      removeEventListener("message", hear);
    };
  }, []);

  return translateTree(
    <section className="mdial" ref={run} aria-label="The dial: 44 oils">
      <div>
        {near ? <iframe ref={frame} src={`${MALIK}/play/dial`} title="A dial with all 44 oils. Scroll or drag to turn it." /> : null}
        <p>Scroll or drag to turn the dial</p>
      </div>
    </section>,
    lang,
  );
}
