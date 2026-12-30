"use client";

// Joshua Bankole: the full section on About, and the short band on Home.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CONTACT, mailtoUrl, whatsappUrl } from "@zebraish/lib/contact";

const PHOTO = "/zb/site/joshua-bankole.webp";
const PAD: CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  maxWidth: "1440px",
  margin: "0 auto",
  paddingLeft: "clamp(20px, 4.4vw, 64px)",
  paddingRight: "clamp(20px, 4.4vw, 64px)",
};

/** The portrait. Zebra bars close over it below the fold and open as it arrives; without scripts or motion it simply shows. */
function Portrait({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [shut, setShut] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    setShut(true);
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShut(false);
        seen.disconnect();
      },
      { threshold: 0.3 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={box} className="fport" data-shut={shut}>
      <img src={PHOTO} alt={alt} width={600} height={800} />
      <div aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ transitionDelay: `${i * 55}ms` }}></i>
        ))}
      </div>
    </div>
  );
}

/** About: who runs the studio. A plain function, so translateTree() can walk the text. */
export function founderSection() {
  return (
    <section id="founder" style={{ background: "#f4f5f5", color: "#0a0a0b", scrollMarginTop: "80px" }}>
      <div className="fgrid" style={{ ...PAD, paddingTop: "clamp(24px, 4vw, 56px)", paddingBottom: "clamp(72px, 9vw, 130px)" }}>
        <Portrait alt="Joshua Bankole, founder of Zebraish Studio" />
        <div style={{ display: "flex", flexDirection: "column", gap: "clamp(26px, 2.6vw, 38px)", minWidth: "0" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <h2 className="hd" style={{ margin: "0", fontSize: "clamp(46px, 7.2vw, 104px)", fontWeight: "900", fontStretch: "100%", lineHeight: ".94", letterSpacing: "-.03em" }}>
              Joshua
              <br />
              Bankole
            </h2>
            <p style={{ margin: "0", fontSize: "21px", fontWeight: "700" }}>Founder, Zebraish Studio</p>
          </div>
          <p style={{ margin: "0", maxWidth: "40ch", fontSize: "clamp(20px, 1.8vw, 25px)", lineHeight: "1.5" }}>
            I started Zebraish because most websites look the same. I build ones you can pick up, turn round and play with. I design, build and test every project myself, so you talk to the person making it from the first message to launch.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 28px" }}>
            <a className="cta fcta" href={whatsappUrl()} style={{ background: "#0a0a0b", color: "#f4f5f5" }}>
              WhatsApp
            </a>
            <a className="fl flink" href={mailtoUrl}>
              {CONTACT.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Home: a short introduction that leads to About. */
export function founderBand() {
  return (
    <section id="founder" aria-label="Meet the founder" style={{ position: "relative", background: "#0a0a0b", color: "#f4f5f5" }}>
      <div className="fgrid fband" style={{ ...PAD, paddingTop: "clamp(64px, 8vw, 112px)", paddingBottom: "clamp(64px, 8vw, 112px)" }}>
        <Portrait alt="Joshua Bankole, founder of Zebraish Studio" />
        <div style={{ display: "flex", flexDirection: "column", gap: "clamp(24px, 2.6vw, 36px)", minWidth: "0" }}>
          <h2 className="hd" style={{ margin: "0", maxWidth: "13ch", fontSize: "clamp(42px, 6vw, 88px)", fontWeight: "900", fontStretch: "100%", lineHeight: ".98", letterSpacing: "-.03em" }}>
            You talk to the person who builds it.
          </h2>
          <p style={{ margin: "0", maxWidth: "46ch", fontSize: "19px", lineHeight: "1.55", color: "#d5d7d8" }}>
            I started Zebraish because most websites look the same. I build ones you can pick up, turn round and play with.
          </p>
          <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.4" }}>
            <strong style={{ display: "block", fontSize: "23px", fontWeight: "900" }}>Joshua Bankole</strong>
            <span>Founder, Zebraish Studio</span>
          </p>
          <div>
            <a className="cta fcta" href="/about#founder" style={{ background: "#f4f5f5", color: "#0a0a0b" }}>
              More about me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
