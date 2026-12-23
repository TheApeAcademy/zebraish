"use client";

// Homepage: one zebra story, from the puddle to the cinema.
import { Fragment, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { tr, translateTree } from "@/lib/zebraish/i18n";
import SCENES from "@/lib/fx/scenes.json";
import { SITES } from "@/lib/zebraish/live-projects";
import { Footer, Header, useEffects } from "./frame";
import { STRIPES } from "./stripes";

// Picture and colour beside each service, in list order; no picture shows the colour with stripes.
const SERVICES = [
  { img: "/zb/site/reverie.webp", color: "#ff5a1f" },
  { img: "/zb/site/malaak.webp", color: "#ff8fc4" },
  { img: "/zb/site/thisorthat.webp", color: "#58c7ff" },
  { img: "", color: "#a58bff" },
  { img: "/zb/site/doberman.webp", color: "#ffd43a" },
  { img: "", color: "#36d49a" },
];

export function HomePage() {
  const { lang } = useLanguage();
  const root = useEffects({
    ...SCENES,
    services: SERVICES,
    // The venom arm waits for the hero film to finish.
    ready: () => document.querySelector<HTMLElement>(".hero")?.dataset.s !== "load" && document.querySelector<HTMLElement>(".hero")?.dataset.s !== "play",
  });
  const [i, setI] = useState(6);
  const [sv, setSv] = useState(0);
  const cur = SITES[i];
  return translateTree(
    <div
      className="z"
      ref={root}
      style={{
        position: "relative",
        width: "100%",
        overflowX: "clip",
        background: "#f4f5f5",
        color: "#0a0a0b",
        fontFamily: "Archivo, 'Arial Black', Arial, sans-serif",
        fontStretch: "100%",
      }}
    >
      <Header home />
      <div className="duo">
        <section
          id="top"
          className="hero"
          data-s="load"
          data-film=""
          style={{ position: "relative", overflow: "hidden", background: "linear-gradient(#ccc6ba, #cdc7bd 55%, #fffaf2)" }}
        >
          <div className="stage" role="img" aria-label="A pool of black liquid rises into spikes, then into the Zebraish zebra">
            <video src="/zb/site/hero.mp4" muted playsInline preload="auto" aria-hidden="true"></video>
            <canvas width="1600" height="900" aria-hidden="true"></canvas>
            <img className="fin" src="/zb/site/final.webp" alt="" />
          </div>
          <div
            className="copy"
            style={{
              width: "100%",
              maxWidth: "1440px",
              margin: "0 auto",
              paddingLeft: "clamp(20px, 4.4vw, 64px)",
              paddingRight: "clamp(20px, 4.4vw, 64px)",
              position: "relative",
              zIndex: "4",
              boxSizing: "border-box",
              minHeight: "max(620px, 56.250vw)",
              paddingTop: "calc(92px + clamp(14px, 6.500vw, 106px))",
              pointerEvents: "none",
            }}
          >
            <div
              className="ent"
              style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "18px", width: "fit-content", pointerEvents: "auto" }}
            >
              <p
                style={{
                  margin: "0",
                  fontSize: "13px",
                  fontWeight: "600",
                  fontStretch: "112%",
                  letterSpacing: ".14em",
                  lineHeight: "1.5",
                  textTransform: "uppercase",
                }}
              >
                Websites, apps and 3D
              </p>
              <h1
                style={{
                  margin: "0",
                  fontSize: "clamp(38px, 3.700vw, 62px)",
                  fontWeight: "800",
                  fontStretch: "125%",
                  lineHeight: "1.04",
                  letterSpacing: ".005em",
                  textTransform: "uppercase",
                }}
              >
                We build
                <br />
                what’s next
              </h1>
              <div style={{ paddingTop: "10px" }}>
                <a
                  className="ven"
                  href="/start"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "60px",
                    boxSizing: "border-box",
                    padding: "0 34px",
                    borderRadius: "99px",
                    background: "#0a0a0b",
                    color: "#f4f5f5",
                    fontSize: "14px",
                    fontWeight: "700",
                    fontStretch: "112%",
                    letterSpacing: ".1em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  Start a project
                </a>
              </div>
            </div>
          </div>
          <div className="ink" aria-hidden="true"></div>
          <div className="bar" aria-hidden="true">
            <div className="fill" style={{ width: "100%", height: "100%", clipPath: "inset(0 100% 0 0)" }}>
              <svg aria-hidden="true" viewBox="0 0 720 80" preserveAspectRatio="xMidYMid slice" style={{ display: "block", width: "100%", height: "100%" }}>
                <path
                  d={STRIPES}
                  fill="#f4f5f5"
                />
              </svg>
            </div>
          </div>
        </section>
        <section id="about" style={{ position: "relative", zIndex: "2", background: "#fffaf2", overflow: "hidden" }}>
          <div
            data-linem=".62,-.02 .80,.07 .55,.13 .20,.09 -.05,.16 .02,.80 .30,.90 .62,.86 .50,1.03"
            data-line="0.706,-.02 .78,.10 .965,.24 .90,.46 .60,.585 .28,.61 .09,.74 .20,.90 .46,.88 .50,1.03"
            style={{ position: "relative" }}
          >
            <div
              style={{
                boxSizing: "border-box",
                width: "100%",
                maxWidth: "1440px",
                margin: "0 auto",
                paddingLeft: "clamp(20px, 4.4vw, 64px)",
                paddingRight: "clamp(20px, 4.4vw, 64px)",
                position: "relative",
                zIndex: "1",
                paddingTop: "clamp(110px, 15vw, 230px)",
                paddingBottom: "clamp(130px, 18vw, 280px)",
              }}
            >
              <p
                data-words="1"
                style={{
                  margin: "0",
                  maxWidth: "17ch",
                  fontSize: "clamp(40px, 6.600vw, 104px)",
                  fontWeight: "800",
                  fontStretch: "108%",
                  lineHeight: "1.02",
                  letterSpacing: "-.03em",
                }}
              >
                We make websites people stop and play with.
              </p>
              <p style={{ margin: "clamp(32px, 4vw, 60px) 0 0 auto", maxWidth: "36ch", fontSize: "21px", lineHeight: "1.5", fontWeight: "500" }}>
                Sites, apps and 3D, built by hand for brands that don’t want to look like everyone else.
              </p>
            </div>
          </div>
        </section>
      </div>
      <section aria-label="Made to move" data-reel="1" style={{ position: "relative", zIndex: "2", background: "#fffaf2" }}>
        <h2 className="vh">Made to move</h2>
        <div className="reelw" style={{ overflow: "hidden" }}>
          <div className="reelin" style={{ background: "#0a0a0b", color: "#f4f5f5", overflow: "hidden" }}>
            <div data-ribbon={tr("MADE TO|MOVE", lang)} style={{ position: "relative", height: "clamp(520px, 56vw, 860px)" }}>
              <canvas aria-hidden="true" style={{ position: "absolute", inset: "0", width: "100%", height: "100%" }}></canvas>
            </div>
          </div>
        </div>
      </section>
      <section id="work" style={{ position: "relative", zIndex: "2", backgroundColor: cur.bg, color: cur.fg }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            paddingTop: "clamp(64px, 8vw, 112px)",
            paddingBottom: "clamp(48px, 6vw, 88px)",
            display: "flex",
            flexDirection: "column",
            gap: "clamp(32px, 4vw, 56px)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px 48px" }}>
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
              13 sites.
              <br />
              All live.
            </h2>
            <p style={{ margin: "0", maxWidth: "36ch", fontSize: "18px", lineHeight: "1.5", color: "inherit" }}>
              Pick a stripe, then click it to go inside. Built by the founder, some before Zebraish Studio had a name.
            </p>
          </div>
          <div className="sx" style={{ overflowX: "auto", padding: "4px 0" }}>
            <div style={{ display: "flex", gap: "6px", height: "clamp(420px, 43vw, 620px)" }}>
              {SITES.map((s, key) => (
                <Fragment key={key}>
                  <button
                    className="stripe"
                    aria-label={`Show ${s.n}`}
                    aria-pressed={key === i}
                    onClick={() => setI(key)}
                    onMouseEnter={() => setI(key)}
                    onFocus={() => setI(key)}
                    style={{
                      flex: `${key === i ? 17 : s.g} 1 0px`,
                      minWidth: key === i ? "260px" : "22px",
                      padding: "0",
                      border: "0",
                      overflow: "hidden",
                      background: "#1c1d1f",
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={s.img}
                      alt=""
                      style={{
                        display: "block",
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: s.pos,
                        filter: key === i ? "none" : "grayscale(1) contrast(1.1)",
                      }}
                    />
                  </button>
                </Fragment>
              ))}
            </div>
          </div>
          <div
            aria-live="polite"
            style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px 48px", minHeight: "132px" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ fontSize: "clamp(44px, 6.4vw, 92px)", fontWeight: "900", lineHeight: ".9", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                {cur.n}
              </div>
              <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.5", color: "inherit" }}>
                {cur.c}
                {". "}
                {cur.d}
              </p>
            </div>
            <button
              className="goin cta"
              style={{
                minHeight: "60px",
                padding: "0 34px",
                border: "0",
                borderRadius: "99px",
                background: "#0a0a0b",
                color: "#f4f5f5",
                font: "inherit",
                fontSize: "17px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Go inside
            </button>
          </div>
        </div>
        <div className="zoom" role="dialog" aria-label="Project" hidden>
          <img className="zpic" src={cur.img} alt="" />
          <div className="zbar">
            <div style={{ background: cur.bg, color: cur.fg }}>
              <div
                style={{
                  boxSizing: "border-box",
                  width: "100%",
                  maxWidth: "1440px",
                  margin: "0 auto",
                  paddingLeft: "clamp(20px, 4.4vw, 64px)",
                  paddingRight: "clamp(20px, 4.4vw, 64px)",
                  paddingTop: "28px",
                  paddingBottom: "32px",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "18px 48px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ fontSize: "clamp(40px, 6vw, 88px)", fontWeight: "900", lineHeight: ".9", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                    {cur.n}
                  </div>
                  <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.5" }}>
                    {cur.c}
                    {". "}
                    {cur.d}
                  </p>
                </div>
                <a
                  target="_blank"
                  rel="noopener"
                  className="cta"
                  href={cur.u}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "56px",
                    boxSizing: "border-box",
                    padding: "0 30px",
                    borderRadius: "999px",
                    background: "#0a0a0b",
                    color: "#f4f5f5",
                    fontSize: "17px",
                    fontWeight: "700",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  Visit live site
                </a>
              </div>
            </div>
          </div>
          <button
            className="zx"
            aria-label="Back to all projects"
            style={{
              position: "absolute",
              right: "24px",
              top: "24px",
              width: "60px",
              height: "60px",
              padding: "0",
              border: "0",
              borderRadius: "50%",
              background: "#0a0a0b",
              color: "#f4f5f5",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="4">
              <path d="M2 2l18 18M20 2 2 20" />
            </svg>
          </button>
        </div>
      </section>
      <section id="services" style={{ background: "#f4f5f5", overflow: "hidden" }}>
        <div
          data-linem="1.05,.012 .80,.035 .50,.022 .20,.045 -.06,.03"
          data-line="1.04,.03 .86,.05 .62,.13 .72,.30 .80,.55 .78,.84 .56,.93 .26,.90 -.04,1.02"
          style={{ position: "relative" }}
        >
          <div
            style={{
              boxSizing: "border-box",
              width: "100%",
              maxWidth: "1440px",
              margin: "0 auto",
              paddingLeft: "clamp(20px, 4.4vw, 64px)",
              paddingRight: "clamp(20px, 4.4vw, 64px)",
              position: "relative",
              zIndex: "1",
              paddingTop: "clamp(90px, 13vw, 200px)",
              paddingBottom: "clamp(90px, 12vw, 180px)",
              display: "flex",
              flexDirection: "column",
              gap: "clamp(40px, 5vw, 80px)",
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
                maxWidth: "12ch",
              }}
            >
              What do you need built?
            </h2>
            <div className="svcrow" style={{ display: "flex", gap: "clamp(24px, 4vw, 64px)", alignItems: "stretch" }}>
              <div style={{ flex: "1 1 0", minWidth: "0", borderBottom: "2px solid #0a0a0b" }}>
                <a
                  className="svc"
                  data-on={sv === 0}
                  href="/start?type=website"
                  onMouseEnter={() => setSv(0)}
                  onFocus={() => setSv(0)}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    columnGap: "24px",
                    rowGap: "4px",
                    padding: "16px 0",
                    borderTop: "2px solid #0a0a0b",
                    color: "#0a0a0b",
                    textDecoration: "none",
                  }}
                >
                  <span
                    className="svcn"
                    style={{
                      fontSize: "clamp(38px, 4.7vw, 68px)",
                      fontWeight: "900",
                      lineHeight: "1",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Websites
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: "600" }}>From €90</span>
                </a>
                <a
                  className="svc"
                  data-on={sv === 1}
                  href="/start?type=ecommerce"
                  onMouseEnter={() => setSv(1)}
                  onFocus={() => setSv(1)}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    columnGap: "24px",
                    rowGap: "4px",
                    padding: "16px 0",
                    borderTop: "2px solid #0a0a0b",
                    color: "#0a0a0b",
                    textDecoration: "none",
                  }}
                >
                  <span
                    className="svcn"
                    style={{
                      fontSize: "clamp(38px, 4.7vw, 68px)",
                      fontWeight: "900",
                      lineHeight: "1",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Online stores
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: "600" }}>From €440</span>
                </a>
                <a
                  className="svc"
                  data-on={sv === 2}
                  href="/start?type=web_app"
                  onMouseEnter={() => setSv(2)}
                  onFocus={() => setSv(2)}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    columnGap: "24px",
                    rowGap: "4px",
                    padding: "16px 0",
                    borderTop: "2px solid #0a0a0b",
                    color: "#0a0a0b",
                    textDecoration: "none",
                  }}
                >
                  <span
                    className="svcn"
                    style={{
                      fontSize: "clamp(38px, 4.7vw, 68px)",
                      fontWeight: "900",
                      lineHeight: "1",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Web apps
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: "600" }}>From €705</span>
                </a>
                <a
                  className="svc"
                  data-on={sv === 3}
                  href="/start?type=ai_application"
                  onMouseEnter={() => setSv(3)}
                  onFocus={() => setSv(3)}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    columnGap: "24px",
                    rowGap: "4px",
                    padding: "16px 0",
                    borderTop: "2px solid #0a0a0b",
                    color: "#0a0a0b",
                    textDecoration: "none",
                  }}
                >
                  <span
                    className="svcn"
                    style={{
                      fontSize: "clamp(38px, 4.7vw, 68px)",
                      fontWeight: "900",
                      lineHeight: "1",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    AI products
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: "600" }}>From €590</span>
                </a>
                <a
                  className="svc"
                  data-on={sv === 4}
                  href="/start?type=branding"
                  onMouseEnter={() => setSv(4)}
                  onFocus={() => setSv(4)}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    columnGap: "24px",
                    rowGap: "4px",
                    padding: "16px 0",
                    borderTop: "2px solid #0a0a0b",
                    color: "#0a0a0b",
                    textDecoration: "none",
                  }}
                >
                  <span
                    className="svcn"
                    style={{
                      fontSize: "clamp(38px, 4.7vw, 68px)",
                      fontWeight: "900",
                      lineHeight: "1",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Branding
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: "600" }}>From €120</span>
                </a>
                <a
                  className="svc"
                  data-on={sv === 5}
                  href="/3d"
                  onMouseEnter={() => setSv(5)}
                  onFocus={() => setSv(5)}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    columnGap: "24px",
                    rowGap: "4px",
                    padding: "16px 0",
                    borderTop: "2px solid #0a0a0b",
                    color: "#0a0a0b",
                    textDecoration: "none",
                  }}
                >
                  <span
                    className="svcn"
                    style={{
                      fontSize: "clamp(38px, 4.7vw, 68px)",
                      fontWeight: "900",
                      lineHeight: "1",
                      letterSpacing: "-.03em",
                      wordSpacing: ".06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    3D worlds
                  </span>
                  <span style={{ fontSize: "18px", fontWeight: "600" }}>Quoted per project</span>
                </a>
              </div>
              <div
                className="svcpic"
                data-wipe="1"
                aria-hidden="true"
                style={{ position: "relative", flex: "0 0 42%", overflow: "hidden", background: "#ff5a1f" }}
              >
                <canvas style={{ position: "absolute", inset: "0", width: "100%", height: "100%" }}></canvas>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="journey" data-explode="1" aria-label="Every piece made for you" style={{ position: "relative", background: "#ff5a1f", color: "#0a0a0b" }}>
        <div className="jst" style={{ background: "#ff5a1f", fontSize: "clamp(20px, 2vw, 30px)" }}>
          <canvas className="jex" aria-hidden="true"></canvas>
          <div
            className="jhead"
            style={{
              boxSizing: "border-box",
              width: "100%",
              maxWidth: "1440px",
              margin: "0 auto",
              paddingLeft: "clamp(20px, 4.4vw, 64px)",
              paddingRight: "clamp(20px, 4.4vw, 64px)",
              position: "absolute",
              left: "0",
              right: "0",
              top: "clamp(90px, 9vw, 130px)",
              pointerEvents: "none",
            }}
          >
            <h2
              style={{
                margin: "0",
                fontWeight: "900",
                fontStretch: "100%",
                lineHeight: ".98",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                fontSize: "clamp(34px, 3.300vw, 54px)",
              }}
            >
              Every piece
              <br />
              made for you.
            </h2>
          </div>
          <div className="lbl" style={{ fontWeight: "900", fontStretch: "125%", lineHeight: "1.1" }}>
            Layout
            <small style={{ display: "block", fontSize: "15px", fontWeight: "500", fontStretch: "100%", paddingTop: "4px" }}>Drawn for your content</small>
          </div>
          <div className="lbl" style={{ fontWeight: "900", fontStretch: "125%", lineHeight: "1.1" }}>
            Colour<small style={{ display: "block", fontSize: "15px", fontWeight: "500", fontStretch: "100%", paddingTop: "4px" }}>Yours, not a theme’s</small>
          </div>
          <div className="lbl" style={{ fontWeight: "900", fontStretch: "125%", lineHeight: "1.1" }}>
            Type<small style={{ display: "block", fontSize: "15px", fontWeight: "500", fontStretch: "100%", paddingTop: "4px" }}>Set by hand</small>
          </div>
          <div className="lbl" style={{ fontWeight: "900", fontStretch: "125%", lineHeight: "1.1" }}>
            Motion<small style={{ display: "block", fontSize: "15px", fontWeight: "500", fontStretch: "100%", paddingTop: "4px" }}>It reacts to people</small>
          </div>
          <div className="lbl" style={{ fontWeight: "900", fontStretch: "125%", lineHeight: "1.1" }}>
            3D<small style={{ display: "block", fontSize: "15px", fontWeight: "500", fontStretch: "100%", paddingTop: "4px" }}>Sculpted from zero</small>
          </div>
          <div className="lbl" style={{ fontWeight: "900", fontStretch: "125%", lineHeight: "1.1" }}>
            Code<small style={{ display: "block", fontSize: "15px", fontWeight: "500", fontStretch: "100%", paddingTop: "4px" }}>Yours to keep</small>
          </div>
        </div>
      </section>
      <section data-journey="1" aria-label="Everybody is looking" style={{ position: "relative", background: "#f4f5f5", color: "#f4f5f5" }}>
        <div className="jst" style={{ background: "#f4f5f5" }}>
          <canvas className="jroom" role="img" aria-label="A cinema full of colourful zebras, all watching you"></canvas>
          <canvas className="jeye" aria-hidden="true"></canvas>
          <div className="jscr" aria-hidden="true">
            <canvas className="jtun" style={{ visibility: "hidden" }}></canvas>
            <canvas className="jfall"></canvas>
          </div>
          <div
            className="jend"
            style={{
              boxSizing: "border-box",
              width: "100%",
              maxWidth: "1440px",
              margin: "0 auto",
              paddingLeft: "clamp(20px, 4.4vw, 64px)",
              paddingRight: "clamp(20px, 4.4vw, 64px)",
              position: "absolute",
              left: "0",
              right: "0",
              top: "clamp(92px, 7.500vw, 120px)",
              zIndex: "5",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "22px 48px",
            }}
          >
            <h2
              className="hd"
              style={{
                margin: "0",
                fontWeight: "900",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
                fontSize: "clamp(44px, 7.200vw, 112px)",
                fontStretch: "120%",
                lineHeight: ".9",
              }}
            >
              Everybody’s
              <br />
              looking.
            </h2>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "20px", paddingTop: "6px" }}>
              <p style={{ margin: "0", maxWidth: "22ch", fontSize: "20px", lineHeight: "1.4", fontWeight: "500" }}>Give them something worth the popcorn.</p>
              <a
                className="ven"
                href="/start"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "76px",
                  boxSizing: "border-box",
                  padding: "0 48px",
                  borderRadius: "999px",
                  background: "#ffd43a",
                  color: "#0a0a0b",
                  fontSize: "22px",
                  fontWeight: "700",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Start a project
              </a>
            </div>
          </div>
          <canvas
            data-pile="popcorn"
            data-hold="1"
            aria-hidden="true"
            style={{ position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "4" }}
          ></canvas>
        </div>
      </section>
      <Footer />
      <a className="next" href="/work" style={{ background: "#0a0a0b", color: "#f4f5f5", textDecoration: "none", borderTop: "1px solid #3a3b3d" }}>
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
                fontStretch: "125%",
                lineHeight: ".9",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
              }}
            >
              Work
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
