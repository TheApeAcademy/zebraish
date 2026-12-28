"use client";

// 3D: a live zebra to throw around, a page to pull apart and what we can make.
import { useState, type CSSProperties } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { Footer, Header, useEffects } from "./frame";
import { STRIPES } from "./stripes";
import { BottlesSection } from "./BottlesSection";
import { IdakeSection } from "./IdakeSection";
import { TownSection } from "./TownSection";

export function ThreeDPage() {
  const { lang } = useLanguage();
  const root = useEffects();
  const [k, setK] = useState(78);
  const [hi, setHi] = useState(-1);
  const pull = (e: { currentTarget: HTMLInputElement }) => setK(Number(e.currentTarget.value));
  // How far apart the layers are, eased 0 to 1.
  const e = (k / 100) ** 2 * (3 - (2 * k) / 100);
  const layer = (n: number) => {
    const up = 4 - n;
    const on = hi === n;
    return { tr: `translateZ(${((up - 2) * 13.5 * e + up * 0.05 + (on ? 3 * e : 0)).toFixed(2)}cqw)`, op: hi < 0 || on ? 1 : 1 - 0.7 * e };
  };
  const edge = `.14cqw solid rgba(10,10,11,${(e * 0.55).toFixed(2)})`;
  const stage = `scale(${(1 - 0.3 * e).toFixed(3)}) rotateX(${(50 * e).toFixed(1)}deg) rotateZ(${(-34 * e).toFixed(1)}deg)`;
  return translateTree(
    <div
      className="z"
      ref={root}
      style={{
        position: "relative",
        width: "100%",
        overflowX: "clip",
        background: "#0a0a0b",
        color: "#f4f5f5",
        fontFamily: "Archivo, 'Arial Black', Arial, sans-serif",
        fontStretch: "100%",
      }}
    >
      <Header dark tuck />
      <section id="top" style={{ position: "relative", overflow: "hidden", paddingTop: "86px" }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            position: "relative",
            minHeight: "clamp(560px, 55vw, 800px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            paddingBottom: "clamp(32px, 4.4vw, 64px)",
          }}
        >
          <div className="z3">
            <div
              data-turn="17"
              role="img"
              aria-label="The Zebraish zebra in 3D, turning as you move"
              style={{
                backgroundImage: "url(/zb/site/turnsheet.webp)",
                backgroundSize: "600% 400%",
                backgroundPosition: "40% 33.330%",
                aspectRatio: "1",
                width: "100%",
              }}
            ></div>
          </div>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "28px" }}>
            <h1
              style={{
                margin: "0",
                display: "flex",
                flexDirection: "column",
                fontSize: "clamp(56px, 8.500vw, 122px)",
                fontWeight: "900",
                lineHeight: ".84",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ fontStretch: "100%" }}>WEBSITES</span>
              <span style={{ fontStretch: "125%" }}>YOU CAN</span>
              <span style={{ fontStretch: "78%", wordSpacing: ".16em" }}>STEP INSIDE.</span>
            </h1>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px 36px" }}>
              <a
                className="ven"
                href="/start?type=3d"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "68px",
                  boxSizing: "border-box",
                  padding: "0 42px",
                  borderRadius: "999px",
                  background: "#f4f5f5",
                  color: "#0a0a0b",
                  fontSize: "20px",
                  fontWeight: "700",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Start a 3D project
              </a>
              <p style={{ margin: "0", maxWidth: "34ch", fontSize: "19px", lineHeight: "1.45", fontWeight: "500" }}>
                Bespoke 3D for the browser, sculpted, lit and built by Zebraish Studio.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section data-toy="1" className="toy" aria-label="A 3D zebra you can spin">
        <div
          style={{
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            position: "relative",
            boxSizing: "border-box",
            minHeight: "max(700px, 62.500vw)",
            paddingTop: "clamp(72px, 8vw, 120px)",
            paddingBottom: "clamp(36px, 4vw, 60px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "32px",
          }}
        >
          <canvas tabIndex={0} role="img" aria-label="The Zebraish zebra in live 3D. Drag to spin it, or use the left and right arrow keys."></canvas>
          <div
            style={{
              position: "relative",
              pointerEvents: "none",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "20px 48px",
            }}
          >
            <h2
              className="hd"
              style={{
                margin: "0",
                fontWeight: "900",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                fontSize: "clamp(56px, 9vw, 140px)",
                fontStretch: "118%",
                lineHeight: ".88",
              }}
            >
              Go on,
              <br />
              grab it.
            </h2>
            <p data-tip="1" style={{ margin: "0", maxWidth: "21ch", fontSize: "21px", lineHeight: "1.4", fontWeight: "600", transition: "opacity .5s" }}>
              Drag to spin. Throw it hard. Tap to poke it. This is live 3D, not a video.
            </p>
          </div>
          <div
            role="group"
            aria-label="Change the material"
            style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "16px 18px", alignItems: "center", justifyContent: "center" }}
          >
            <button className="mat" data-mat="enamel" data-b3="1" aria-pressed="true" style={{ "--mb": "#f4f5f5", "--mf": "#0a0a0b" } as CSSProperties}>
              Stripes
            </button>
            <button
              className="mat"
              data-mat="chrome"
              data-b3="1"
              aria-pressed="false"
              style={{ "--mb": "linear-gradient(115deg,#fff,#aab4bd 38%,#f6fafc 55%,#7c8790)", "--mf": "#0a0a0b" } as CSSProperties}
            >
              Chrome
            </button>
            <button
              className="mat"
              data-mat="gold"
              data-b3="1"
              aria-pressed="false"
              style={{ "--mb": "linear-gradient(115deg,#ffe9a8,#e2a02e 45%,#ffdf86 60%,#b87512)", "--mf": "#0a0a0b" } as CSSProperties}
            >
              Gold
            </button>
            <button className="mat" data-mat="candy" data-b3="1" aria-pressed="false" style={{ "--mb": "#ff2f7a", "--mf": "#0a0a0b" } as CSSProperties}>
              Candy
            </button>
            <button
              className="mat"
              data-mat="heat"
              data-b3="1"
              aria-pressed="false"
              style={{ "--mb": "linear-gradient(100deg,#7a4bff,#ff4d8d 40%,#ff8a2a 68%,#ffe14d)", "--mf": "#0a0a0b" } as CSSProperties}
            >
              Heat
            </button>
          </div>
        </div>
      </section>
      <TownSection />
      <BottlesSection />
      <IdakeSection />
      <section style={{ background: "#f4f5f5", color: "#0a0a0b" }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            paddingTop: "clamp(72px, 9vw, 130px)",
            paddingBottom: "clamp(48px, 6vw, 88px)",
            display: "flex",
            flexDirection: "column",
            gap: "clamp(28px, 4vw, 56px)",
          }}
        >
          <h2
            className="hd"
            style={{
              margin: "0",
              fontSize: "clamp(46px, 7.2vw, 104px)",
              fontWeight: "900",
              fontStretch: "100%",
              lineHeight: ".98",
              letterSpacing: "-.03em",
              wordSpacing: ".06em",
            }}
          >
            Take one
            <br />
            apart.
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "32px 56px" }}>
            <div style={{ flex: "999 1 620px", minWidth: "min(100%, 300px)", display: "flex", flexDirection: "column", gap: "20px" }}>
              <div data-lean="9" style={{ containerType: "inline-size" }}>
                <div
                  aria-hidden="true"
                  className="pull"
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", perspective: "190cqw", overflow: "visible" }}
                >
                  <div style={{ position: "relative", width: "100cqw", height: "58cqw", flex: "none", transformStyle: "preserve-3d", transform: stage }}>
                    <div
                      className="lay"
                      style={{ position: "absolute", inset: "0", transform: layer(4).tr, opacity: layer(4).op, boxSizing: "border-box", border: edge }}
                    >
                      <div style={{ position: "absolute", inset: "0", background: "#f4f5f5", display: "flex", gap: "1.500cqw", padding: "0 4cqw" }}>
                        <div style={{ flex: "1", border: ".15cqw dashed #9a9ea1", borderTop: "0", borderBottom: "0" }}></div>
                        <div style={{ flex: "1", border: ".15cqw dashed #9a9ea1", borderTop: "0", borderBottom: "0" }}></div>
                        <div style={{ flex: "1", border: ".15cqw dashed #9a9ea1", borderTop: "0", borderBottom: "0" }}></div>
                        <div style={{ flex: "1", border: ".15cqw dashed #9a9ea1", borderTop: "0", borderBottom: "0" }}></div>
                        <div style={{ flex: "1", border: ".15cqw dashed #9a9ea1", borderTop: "0", borderBottom: "0" }}></div>
                        <div style={{ flex: "1", border: ".15cqw dashed #9a9ea1", borderTop: "0", borderBottom: "0" }}></div>
                      </div>
                    </div>
                    <div
                      className="lay"
                      style={{ position: "absolute", inset: "0", transform: layer(3).tr, opacity: layer(3).op, boxSizing: "border-box", border: edge }}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 360 80"
                        preserveAspectRatio="xMidYMid slice"
                        style={{ position: "absolute", right: "0", top: "0", width: "46%", height: "100%" }}
                      >
                        <path
                          d={STRIPES}
                          fill="#d3d6d7"
                        />
                      </svg>
                    </div>
                    <div
                      className="lay"
                      style={{ position: "absolute", inset: "0", transform: layer(2).tr, opacity: layer(2).op, boxSizing: "border-box", border: edge }}
                    >
                      <img src="/zb/site/halftone-2f4716.webp" alt="" style={{ position: "absolute", right: "1%", top: "2%", height: "98%", width: "auto" }} />
                    </div>
                    <div
                      className="lay"
                      style={{ position: "absolute", inset: "0", transform: layer(1).tr, opacity: layer(1).op, boxSizing: "border-box", border: edge }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: "5cqw",
                          top: "11cqw",
                          fontSize: "11cqw",
                          lineHeight: ".86",
                          fontWeight: "900",
                          letterSpacing: "-.03em",
                          wordSpacing: ".06em",
                          color: "#0a0a0b",
                          fontStretch: "80%",
                        }}
                      >
                        WE BUILD
                        <br />
                        WHAT’S
                        <br />
                        NEXT.
                      </div>
                    </div>
                    <div
                      className="lay"
                      style={{ position: "absolute", inset: "0", transform: layer(0).tr, opacity: layer(0).op, boxSizing: "border-box", border: edge }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: "5cqw",
                          right: "5cqw",
                          top: "3cqw",
                          display: "flex",
                          gap: "3cqw",
                          fontSize: "1.700cqw",
                          fontWeight: "700",
                          color: "#0a0a0b",
                        }}
                      >
                        <span style={{ flex: "1" }}>Zebraish</span>
                        <span>Work</span>
                        <span>Services</span>
                        <span>3D</span>
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          left: "5cqw",
                          bottom: "3cqw",
                          padding: "1.400cqw 3cqw",
                          borderRadius: "9cqw",
                          background: "#0a0a0b",
                          color: "#f4f5f5",
                          fontSize: "2cqw",
                          fontWeight: "700",
                        }}
                      >
                        Start a project
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "17px", fontWeight: "700" }}>
                Pull it apart
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={k}
                  onInput={pull}
                  onChange={pull}
                  style={{ width: "100%", height: "44px", margin: "0", accentColor: "#0a0a0b", cursor: "ew-resize" }}
                />
              </label>
            </div>
            <ol style={{ flex: "1 1 280px", margin: "0", padding: "0", listStyle: "none", borderBottom: "2px solid #0a0a0b" }}>
              <li
                onMouseEnter={() => setHi(0)}
                onMouseLeave={() => setHi(-1)}
                style={{ padding: "14px 0", borderTop: "2px solid #0a0a0b", display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Interaction</span>
                <span style={{ fontSize: "16px", lineHeight: "1.45" }}>It answers when you move, touch or scroll.</span>
              </li>
              <li
                onMouseEnter={() => setHi(1)}
                onMouseLeave={() => setHi(-1)}
                style={{ padding: "14px 0", borderTop: "2px solid #0a0a0b", display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Type</span>
                <span style={{ fontSize: "16px", lineHeight: "1.45" }}>The words, set so they carry the scene.</span>
              </li>
              <li
                onMouseEnter={() => setHi(2)}
                onMouseLeave={() => setHi(-1)}
                style={{ padding: "14px 0", borderTop: "2px solid #0a0a0b", display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>3D model</span>
                <span style={{ fontSize: "16px", lineHeight: "1.45" }}>Sculpted for you and your brand.</span>
              </li>
              <li
                onMouseEnter={() => setHi(3)}
                onMouseLeave={() => setHi(-1)}
                style={{ padding: "14px 0", borderTop: "2px solid #0a0a0b", display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Pattern</span>
                <span style={{ fontSize: "16px", lineHeight: "1.45" }}>Texture and light that belong to your brand.</span>
              </li>
              <li
                onMouseEnter={() => setHi(4)}
                onMouseLeave={() => setHi(-1)}
                style={{ padding: "14px 0", borderTop: "2px solid #0a0a0b", display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Layout</span>
                <span style={{ fontSize: "16px", lineHeight: "1.45" }}>A page that still works on every screen.</span>
              </li>
            </ol>
          </div>
        </div>
      </section>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 80"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: "block", width: "100%", height: "clamp(64px, 6.9vw, 100px)", background: "#0a0a0b" }}
      >
        <g fill="#f4f5f5">
          <path
            id="hide"
            d={STRIPES}
          />
          <use href="#hide" x="720" />
          <use href="#hide" x="1440" />
          <use href="#hide" x="2160" />
        </g>
      </svg>
      <section style={{ background: "#0a0a0b", color: "#f4f5f5" }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            paddingTop: "clamp(56px, 7vw, 100px)",
            paddingBottom: "clamp(72px, 9vw, 130px)",
            display: "flex",
            flexDirection: "column",
            gap: "clamp(32px, 4vw, 56px)",
          }}
        >
          <h2
            className="hd"
            style={{
              margin: "0",
              fontSize: "clamp(46px, 7.2vw, 104px)",
              fontWeight: "900",
              fontStretch: "100%",
              lineHeight: ".98",
              letterSpacing: "-.03em",
              wordSpacing: ".06em",
            }}
          >
            What we can make.
          </h2>
          <div data-cloud="1" className="cloud">
            <ul style={{ margin: "0", padding: "0", listStyle: "none", borderBottom: "2px solid #f4f5f5" }}>
              <li className="shp" data-shape="0" style={{ borderTop: "2px solid #f4f5f5" }}>
                <button aria-pressed="true">
                  <span
                    style={{
                      display: "block",
                      fontSize: "clamp(34px, 4.200vw, 62px)",
                      fontWeight: "900",
                      lineHeight: ".98",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                    }}
                  >
                    <span className="svcn">Products</span> <span style={{ fontWeight: "300", fontStretch: "75%" }}>you can turn</span>
                  </span>
                  <span className="txt" style={{ display: "block", paddingTop: "12px", maxWidth: "38ch", fontSize: "18px", lineHeight: "1.5" }}>
                    Let people pick it up, look inside and change the colour.
                  </span>
                </button>
              </li>
              <li className="shp" data-shape="1" style={{ borderTop: "2px solid #f4f5f5" }}>
                <button aria-pressed="false">
                  <span
                    style={{
                      display: "block",
                      fontSize: "clamp(34px, 4.200vw, 62px)",
                      fontWeight: "900",
                      lineHeight: ".98",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                    }}
                  >
                    <span className="svcn">Stories</span> <span style={{ fontWeight: "300", fontStretch: "75%" }}>that move</span>
                  </span>
                  <span className="txt" style={{ display: "block", paddingTop: "12px", maxWidth: "38ch", fontSize: "18px", lineHeight: "1.5" }}>
                    A film the visitor controls, scene by scene, as they scroll.
                  </span>
                </button>
              </li>
              <li className="shp" data-shape="2" style={{ borderTop: "2px solid #f4f5f5" }}>
                <button aria-pressed="false">
                  <span
                    style={{
                      display: "block",
                      fontSize: "clamp(34px, 4.200vw, 62px)",
                      fontWeight: "900",
                      lineHeight: ".98",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                    }}
                  >
                    <span className="svcn">Worlds</span> <span style={{ fontWeight: "300", fontStretch: "75%" }}>to walk through</span>
                  </span>
                  <span className="txt" style={{ display: "block", paddingTop: "12px", maxWidth: "38ch", fontSize: "18px", lineHeight: "1.5" }}>
                    A place for your brand, with things to find in it.
                  </span>
                </button>
              </li>
              <li className="shp" data-shape="3" style={{ borderTop: "2px solid #f4f5f5" }}>
                <button aria-pressed="false">
                  <span
                    style={{
                      display: "block",
                      fontSize: "clamp(34px, 4.200vw, 62px)",
                      fontWeight: "900",
                      lineHeight: ".98",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                    }}
                  >
                    <span className="svcn">Launches</span> <span style={{ fontWeight: "300", fontStretch: "75%" }}>to share</span>
                  </span>
                  <span className="txt" style={{ display: "block", paddingTop: "12px", maxWidth: "38ch", fontSize: "18px", lineHeight: "1.5" }}>
                    One big moment, made for a single day.
                  </span>
                </button>
              </li>
            </ul>
            <canvas role="img" aria-label="Thousands of dots that rebuild themselves into each idea and glow under your cursor"></canvas>
          </div>
          <ol
            style={{
              margin: "0",
              padding: "32px 0 0",
              listStyle: "none",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
              gap: "32px",
            }}
          >
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>Talk</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5" }}>Tell us the idea. We come back with a direction and one flat price.</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>Model</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5" }}>We sculpt the object or the world, and you approve how it looks.</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>Build</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5" }}>We bring it to life in the browser. You follow on a preview link.</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>Launch</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5" }}>It goes live on your domain. Once it’s paid, the code and the finished 3D models are yours.</span>
            </li>
          </ol>
        </div>
      </section>
      <section aria-label="Start a project" style={{ position: "relative", overflow: "hidden", background: "#36d49a", color: "#0a0a0b" }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            position: "relative",
            zIndex: "3",
            minHeight: "max(620px, 60vw)",
            paddingTop: "clamp(80px, 9vw, 140px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "40px",
            pointerEvents: "none",
          }}
        >
          <h2
            className="hd"
            style={{
              margin: "0",
              fontWeight: "900",
              letterSpacing: "-.03em",
              wordSpacing: ".06em",
              fontSize: "clamp(54px, 10vw, 150px)",
              fontStretch: "112%",
              lineHeight: ".88",
            }}
          >
            Bring us the strange one.
          </h2>
          <div style={{ pointerEvents: "auto" }}>
            <a
              className="ven"
              href="/start?type=3d"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "76px",
                boxSizing: "border-box",
                padding: "0 48px",
                borderRadius: "999px",
                background: "#0a0a0b",
                color: "#f4f5f5",
                fontSize: "22px",
                fontWeight: "700",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Start a 3D project
            </a>
          </div>
        </div>
        <canvas
          data-pile="marbles"
          aria-hidden="true"
          style={{ position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "2" }}
        ></canvas>
      </section>
      <Footer />
      <a className="next" href="/about" style={{ background: "#0a0a0b", color: "#f4f5f5", textDecoration: "none", borderTop: "1px solid #3a3b3d" }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            paddingTop: "clamp(40px, 5vw, 72px)",
            paddingBottom: "clamp(40px, 5vw, 72px)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "24px",
          }}
        >
          <span style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <span style={{ fontSize: "17px", fontWeight: "600" }}>Keep scrolling</span>
            <span
              style={{
                fontSize: "clamp(56px, 9vw, 130px)",
                fontWeight: "900",
                fontStretch: "62%",
                lineHeight: ".9",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
              }}
            >
              About
            </span>
          </span>
          <span aria-hidden="true" style={{ width: "min(260px, 60%)", height: "14px", background: "#2b2c2e", overflow: "hidden" }}>
            <span
              className="nbar"
              style={{ display: "block", width: "100%", height: "100%", background: "#ffd43a", transform: "scaleX(0)", transformOrigin: "0 50%" }}
            ></span>
          </span>
        </div>
      </a>
    </div>,
    lang,
  );
}
