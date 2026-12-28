"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { start } from "@/lib/fx/page";
import { CONTACT, instagramUrl, mailtoUrl, whatsappUrl } from "@zebraish/lib/contact";

/** Runs the page's canvases and scroll effects on the returned ref. `options` must not change after the first render. */
export function useEffects(options: Record<string, unknown> = {}) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(options);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let gone = false;
    let off: (() => void) | undefined;
    const stop = start(el);
    import("@/lib/fx/fx")
      .then((fx) => {
        if (!gone) off = fx.mount(el, first.current);
      })
      .catch((e) => console.error(e)); // the page still reads and works without its effects
    return () => {
      gone = true;
      stop();
      off?.();
    };
  }, []);
  return root;
}

// With `tuck`, the bar slides away as you scroll down and comes back on its own ground when you scroll up,
// so it never runs through the big words and pictures.
export function Header({ home = false, dark = false, tuck = false }: { home?: boolean; dark?: boolean; tuck?: boolean }) {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [menu, setMenu] = useState(false);
  const toggle = () => setMenu((m) => !m);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!tuck) return;
    let last = scrollY;
    const move = () => {
      const b = bar.current, y = Math.max(0, scrollY);
      if (!b || (Math.abs(y - last) < 6 && y > 40)) return;
      b.classList.toggle("ground", y > 40);
      b.classList.toggle("away", y > 160 && y > last && !b.querySelector("nav.navm") && !b.querySelector(":focus-visible"));
      last = y;
    };
    const back = () => bar.current?.classList.remove("away"); // reached with the keyboard
    const b = bar.current;
    move();
    addEventListener("scroll", move, { passive: true });
    b?.addEventListener("focusin", back);
    return () => {
      removeEventListener("scroll", move);
      b?.removeEventListener("focusin", back);
    };
  }, [tuck]);
  return translateTree(
    <div ref={bar} className={tuck ? "hd0 tuck" : "hd0"} style={{ color: dark ? "#f4f5f5" : "#0a0a0b" }}>
      <header
        style={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "1440px",
          margin: "0 auto",
          paddingLeft: "clamp(20px, 4.4vw, 64px)",
          paddingRight: "clamp(20px, 4.4vw, 64px)",
          position: "relative",
          zIndex: "5",
          paddingTop: "18px",
          paddingBottom: "18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "24px",
        }}
      >
        <a href={home ? "#top" : "/"} aria-label="Zebraish home" style={{ display: "flex", padding: "8px 0" }}>
          <img
            className="logo"
            src="/zb/site/wordmark.png"
            alt="Zebraish"
            style={{ display: "block", height: "34px", width: "auto", filter: dark ? undefined : "invert(1)" }}
          />
        </a>
        <nav className="navl" aria-label="Main" style={{ display: "flex", alignItems: "center", gap: "34px" }}>
          <a className="nl" href="/work" style={{ color: "inherit", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "12px 0" }}>
            Work
          </a>
          <a
            className="nl"
            href={home ? "#services" : "/#services"}
            style={{ color: "inherit", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "12px 0" }}
          >
            Services
          </a>
          <a className="nl" href="/3d" style={{ color: "inherit", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "12px 0" }}>
            3D
          </a>
          <a className="nl" href="/about" style={{ color: "inherit", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "12px 0" }}>
            About
          </a>
        </nav>
        <div className="navl" style={{ display: "flex", alignItems: "center", gap: "28px" }}>
          <a className="nl" href="/track" style={{ color: "inherit", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "12px 0" }}>
            Track project
          </a>
          <a
            className="nl"
            href={`?lang=${es ? "en" : "es"}`}
            style={{ color: "inherit", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "12px 0" }}
          >
            {es ? "English" : "Español"}
          </a>
          <a
            className="st"
            href="/start"
            style={{
              color: "inherit",
              fontSize: "16px",
              padding: "12px 0",
              fontWeight: "800",
              textDecoration: "underline",
              textUnderlineOffset: "6px",
              textDecorationThickness: "3px",
            }}
          >
            Start a project
          </a>
        </div>
        <button
          className="navm"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={toggle}
          style={{
            width: "48px",
            height: "48px",
            padding: "0",
            border: "0",
            background: "transparent",
            color: "inherit",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg aria-hidden="true" width="30" height="22" viewBox="0 0 30 22">
            <path d="M0 0h30l-3 5H0zM0 8.500h22l-3 5H0zM0 17h27l-3 5H0z" fill="currentColor" />
          </svg>
        </button>
      </header>
      {menu ? (
        <>
          <nav
            className="navm"
            aria-label="Menu"
            style={{ position: "relative", background: "#0a0a0b", color: "#f4f5f5", padding: "20px", display: "flex", flexDirection: "column" }}
          >
            <a
              href="/work"
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "125%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              Work
            </a>
            <a
              href={home ? "#services" : "/#services"}
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "75%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              Services
            </a>
            <a
              href="/3d"
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "100%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              3D
            </a>
            <a
              href="/about"
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "62%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              About
            </a>
            <a
              href="/track"
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "88%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              Track project
            </a>
            <a
              href="/start"
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "75%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              Start a project
            </a>
            <a
              href={`?lang=${es ? "en" : "es"}`}
              onClick={toggle}
              style={{
                color: "#f4f5f5",
                textDecoration: "none",
                fontSize: "44px",
                fontWeight: "900",
                fontStretch: "112%",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                lineHeight: "1",
                padding: "12px 0",
              }}
            >
              {es ? "English" : "Español"}
            </a>
          </nav>
        </>
      ) : null}
    </div>,
    lang,
  );
}

// "ZEBRAISH" as a 240 x 46 grid of dots, one bit each.
const BITS =
  "00000000000000003ff000000000000000000000000000000000ffe0000000000000000000003ff00000000000000000000007f000000000ffe0000000000000000000003ff0000000000000000000001ff800000000ffe0000000000000000000003ff0000000000000000000001ffc00000000ffe0000000000000000000003ff0000000000000000000003ffc00000000ffe0000000000000000000003ff0000000000000000000003ffc00000000ffe0000000000000000000003ff0000000000000000000003ffc00000000ffe0000000000000000000003ff0000000000000000000001ffc00000000ffe0000000000000000000003ff0000000000000000000001ffc00000000ffe0000000000000000000003ff0000000000000000000000ff800000000ffe0000000000000000000003ff00000000000000000000007e000000000ffe0000000000000000000003ff000000000000000000000000000000000ffe0000000000000000000003ff000000000000000000000000000000000ffe0000000000000000000003ff000000000000000000000000000000000ffe0000000000000003ff0003e743fc00000007e007ff0000000003ff800ffe0ff00fffffff001fffe003f1caff8007fe1fe03ffff001ffc01ffff00ffe3ffe0fffffff007ffff003f0ecffe007fe3fe0fffff801ffc03ffffc0ffeffff0fffffff00fffffc03fc6c1ff007fe7fe1fffffc01ffc0fffffe0fffffff8fffffff03fffffe03ff5613f807feffe7fffffe01ffc1ffffff0fffffffcfffffff07ffffff03ff2e21fc07ffffe7ffffff01ffc1fffffe0fffffffcfffffff07ffffff03fdae63fe07ffffe3ffffff81ffc3fffffc0fffffffefffffff0fff03ff83f98644fe07ffffe1ff0fff81ffc3ffc3f80fffffffe0001ffe1ffc01ff83f5964c7f07ffffe0f803ff81ffc3ff00f00fffe3ffe0003ffc1ff800ffc3f68508ff07fff0006001ffc1ffc3ff00200fff80ffe0007ffc1ff0007fc3fa8999bf87ffc0000000ffc1ffc3ff00000fff00fff000fff83ff0007fc3fc39931f87ff80000000ffc1ffc3ffc0000ffe007ff001fff03fffffffc3fcc0923f87ff000000ffffc1ffc3fffc000ffe007ff003ffe03fffffffe3fb8c907f87ff00003fffffc1ffc3ffffc00ffe007ff007ffc03fffffffe3eb7cb4df87ff0001ffffffc1ffc1fffff00ffe007ff00fff803fffffffe3f285219f87fe0003ffffffc1ffc0fffffc0ffe007ff01fff003fffffffe3fd61211f87fe0007ffffffc1ffc07ffffe0ffe007ff03ffe003fffffffe3ff13423f87fe000fffffffc1ffc01ffffe0ffe007ff07ffc003fffffffe3ff9f463f87fe000fff80ffc1ffc003ffff0ffe007ff0fff8003ff0000003fe7f8c7f87fe001ffc00ffc1ffc0003fff0ffe007ff1fff0003ff0000003ffff18ff87fe001ff800ffc1ffc00007ff0ffe007ff3ffe0001ff8002003fffe31ff87fe001ff800ffc1ffc02003ff0ffe007ff7ffc0001ffc007003fffc63ff07fe001ff801ffc1ffc07003ff0ffe007fffffffff0fff00fc03fff8c7ff07fe001ffc03ffc1ffc0f807ff0ffe007fffffffff8fffffff03fff98ffe07fe001fff0fffc1ffc1ff0fff0ffe007fffffffff87ffffff83fff31ffe07fe001fffffffc1ffc3fffffe0ffe007fffffffff83ffffff83fff23ffc07fe000fffffffc1ffc7fffffe0ffe007fffffffff81ffffff03fff47ff807fe000fffffffc1ffc7fffffc0ffe007fffffffff80fffffc03fffcfff007fe0007fffeffc1ffc3fffff80ffe007fffffffff807ffff803ff39ffe007fe0003fffcffc1ffc0fffff00ffe007fffffffff801fffe003ff09ff8007fe0000fff87fc1ffc03fffc00ffe007ff00000000001ff00000003fc00000000001fc00000000007fe00000000000";

export function Footer() {
  const { lang } = useLanguage();
  const es = lang === "es";
  return translateTree(
    <footer style={{ background: "#0a0a0b", color: "#f4f5f5" }}>
      <div
        style={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "1440px",
          margin: "0 auto",
          paddingLeft: "clamp(20px, 4.4vw, 64px)",
          paddingRight: "clamp(20px, 4.4vw, 64px)",
          paddingTop: "56px",
          paddingBottom: "40px",
          display: "flex",
          flexDirection: "column",
          gap: "clamp(48px, 6vw, 88px)",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "28px" }}>
          <nav aria-label="Contact" style={{ display: "flex", flexDirection: "column" }}>
            <a className="fl" href={whatsappUrl()} style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              WhatsApp
            </a>
            <a className="fl" href={mailtoUrl} style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              {CONTACT.email}
            </a>
            <a className="fl" href={instagramUrl} style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Instagram
            </a>
          </nav>
          <nav aria-label="Zebraish" style={{ display: "flex", flexDirection: "column" }}>
            <a className="fl" href="/collaborate" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Collaborate
            </a>
            <a className="fl" href="/login" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Collaborator login
            </a>
            <a className="fl" href="/track" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Track your project
            </a>
            <a className="fl" href={`?lang=${es ? "en" : "es"}`} style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              {es ? "English" : "Español"}
            </a>
          </nav>
          <nav aria-label="Legal" style={{ display: "flex", flexDirection: "column" }}>
            <a className="fl" href="/terms" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Terms
            </a>
            <a className="fl" href="/privacy" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Privacy
            </a>
            <a className="fl" href="/cookies" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Cookies
            </a>
            <a className="fl" href="/aviso-legal" style={{ color: "#f4f5f5", textDecoration: "none", fontSize: "17px", padding: "10px 0" }}>
              Legal notice
            </a>
          </nav>
          <p style={{ margin: "0", padding: "10px 0", fontSize: "17px", lineHeight: "1.5", color: "#b9bcbe" }}>
            Based in Nigeria.
            <br />
            Building for people worldwide.
          </p>
        </div>
        <canvas
          data-heat="1"
          data-rows="46"
          data-bits={BITS}
          role="img"
          aria-label="Zebraish"
          style={{ display: "block", width: "100%", aspectRatio: "240 / 46", touchAction: "pan-y" }}
        ></canvas>
      </div>
    </footer>,
    lang,
  );
}
