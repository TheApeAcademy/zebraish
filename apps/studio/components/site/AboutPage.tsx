"use client";

// About: the founder, how we work and the rest of Zebraish.
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { Footer, Header, useEffects } from "./frame";

export function AboutPage() {
  const { lang } = useLanguage();
  const root = useEffects();
  const [cut, setCut] = useState(46);
  const cutL = `${cut}%`;
  const clip = `inset(0 ${100 - cut}% 0 0)`;
  const drag = (e: { currentTarget: HTMLInputElement }) => setCut(Number(e.currentTarget.value));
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
      <Header />
      <section
        id="founder"
        style={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "1440px",
          margin: "0 auto",
          paddingLeft: "clamp(20px, 4.4vw, 64px)",
          paddingRight: "clamp(20px, 4.4vw, 64px)",
          paddingTop: "clamp(130px, 12vw, 180px)",
          paddingBottom: "clamp(72px, 9vw, 130px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "48px 5%",
        }}
      >
        <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "32px" }}>
          <h1 style={{ margin: "0", maxWidth: "11ch", fontSize: "clamp(44px, 6.200vw, 92px)", fontWeight: "900", lineHeight: ".98", letterSpacing: "-.03em" }}>
            I turn ideas into real, hand‑built digital products.
          </h1>
          <p style={{ margin: "0", maxWidth: "44ch", fontSize: "19px", lineHeight: "1.5" }}>
            <strong>The founder, Zebraish Studio.</strong>
            {" No templates. No agency bloat. You work with me directly, and once it’s paid, the finished site and its code are yours."}
          </p>
        </div>
        <canvas
          data-half="1"
          role="img"
          aria-label="The Zebraish zebra made of dots that scatter around your cursor"
          style={{ display: "block", flex: "1 1 440px", minWidth: "0", width: "100%", aspectRatio: "1 / 1.02", touchAction: "pan-y" }}
        ></canvas>
      </section>
      <div className="wipe" aria-hidden="true" style={{ background: "#f4f5f5" }}>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
        <div style={{ background: "#0a0a0b" }}></div>
      </div>
      <section id="process" style={{ background: "#0a0a0b", color: "#f4f5f5" }}>
        <div
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            paddingTop: "clamp(64px, 8vw, 112px)",
            paddingBottom: "clamp(40px, 5vw, 72px)",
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
            From sketch
            <br />
            to live.
          </h2>
          <div data-grow="1" style={{ position: "relative", width: "100%", aspectRatio: "1600 / 874", overflow: "hidden", background: "#f4f5f5" }}>
            <img
              src="/zb/site/reverie.webp"
              alt="The finished Reverie salon website"
              style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div aria-hidden="true" style={{ position: "absolute", inset: "0", background: "#f4f5f5", clipPath: clip }}>
              <div
                style={{
                  position: "absolute",
                  left: "14%",
                  top: "2.5%",
                  width: "72%",
                  height: "7%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "10px",
                }}
              ></div>
              <div style={{ position: "absolute", left: "36%", top: "5.6%", width: "4.5%", height: "0.8%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "43%", top: "5.6%", width: "4.5%", height: "0.8%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "50%", top: "5.6%", width: "4.5%", height: "0.8%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "57%", top: "5.6%", width: "4.5%", height: "0.8%", background: "#0a0a0b" }}></div>
              <div
                style={{
                  position: "absolute",
                  left: "79%",
                  top: "3.8%",
                  width: "5.5%",
                  height: "4.4%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "99px",
                }}
              ></div>
              <div style={{ position: "absolute", left: "4.5%", top: "47%", width: "33%", height: "5.4%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "4.5%", top: "57.5%", width: "28%", height: "5.4%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "4.5%", top: "68%", width: "26%", height: "1.1%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "4.5%", top: "71.5%", width: "29%", height: "1.1%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "4.5%", top: "75%", width: "20%", height: "1.1%", background: "#0a0a0b" }}></div>
              <div
                style={{
                  position: "absolute",
                  left: "4.5%",
                  top: "85%",
                  width: "13%",
                  height: "7%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "99px",
                }}
              ></div>
              <div
                style={{
                  position: "absolute",
                  left: "19%",
                  top: "85%",
                  width: "14%",
                  height: "7%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "99px",
                }}
              ></div>
              <div
                style={{
                  position: "absolute",
                  left: "76%",
                  top: "68%",
                  width: "20%",
                  height: "25%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "10px",
                }}
              ></div>
              <div style={{ position: "absolute", left: "78.5%", top: "73%", width: "6%", height: "3.6%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "78.5%", top: "82%", width: "14%", height: "1.1%", background: "#0a0a0b" }}></div>
              <div style={{ position: "absolute", left: "78.5%", top: "86%", width: "10%", height: "1.1%", background: "#0a0a0b" }}></div>
              <div
                style={{
                  position: "absolute",
                  left: "63%",
                  top: "18%",
                  width: "5%",
                  height: "38%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "99px",
                }}
              ></div>
              <div
                style={{
                  position: "absolute",
                  left: "71%",
                  top: "15%",
                  width: "6%",
                  height: "42%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "99px",
                }}
              ></div>
              <div
                style={{
                  position: "absolute",
                  left: "80%",
                  top: "11%",
                  width: "7%",
                  height: "50%",
                  boxSizing: "border-box",
                  border: "2px solid #0a0a0b",
                  borderRadius: "99px",
                }}
              ></div>
            </div>
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "0",
                bottom: "0",
                left: cutL,
                width: "6px",
                marginLeft: "-3px",
                background: "#f4f5f5",
                boxShadow: "0 0 0 2px #0a0a0b",
              }}
            ></div>
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "50%",
                left: cutL,
                width: "64px",
                height: "64px",
                margin: "-32px 0 0 -32px",
                borderRadius: "50%",
                background: "#f4f5f5",
                boxShadow: "0 0 0 2px #0a0a0b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="34" height="20" viewBox="0 0 34 20" fill="none" stroke="#0a0a0b" strokeWidth="3">
                <path d="M10 2 2 10l8 8M24 2l8 8-8 8" />
              </svg>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={cut}
              onInput={drag}
              onChange={drag}
              aria-label="Drag from sketch to finished site"
              style={{ position: "absolute", inset: "0", width: "100%", height: "100%", margin: "0", opacity: "0", cursor: "ew-resize" }}
            />
          </div>
          <ol
            style={{
              margin: "0",
              padding: "0",
              listStyle: "none",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
              gap: "32px",
            }}
          >
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>Tell us</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#b9bcbe" }}>Fill in the project form or send a message. It takes five minutes.</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>We shape it</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#b9bcbe" }}>Within 48 hours you get a visual direction and one flat price.</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>We build it</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#b9bcbe" }}>You get a live preview link. We refine it until it’s right.</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span style={{ fontSize: "30px", fontWeight: "900", letterSpacing: "-.02em" }}>You launch</span>
              <span style={{ fontSize: "17px", lineHeight: "1.5", color: "#b9bcbe" }}>It goes live on your domain. Once it’s paid, the finished site and its code are yours.</span>
            </li>
          </ol>
        </div>
      </section>
      <div className="wipe" aria-hidden="true" style={{ background: "#0a0a0b" }}>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
        <div style={{ background: "#f4f5f5" }}></div>
      </div>
      <section
        id="ecosystem"
        style={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "1440px",
          margin: "0 auto",
          paddingLeft: "clamp(20px, 4.4vw, 64px)",
          paddingRight: "clamp(20px, 4.4vw, 64px)",
          paddingTop: "clamp(64px, 8vw, 112px)",
          paddingBottom: "clamp(64px, 8vw, 112px)",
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
            Bigger than
            <br />a studio.
          </h2>
          <p style={{ margin: "0", maxWidth: "36ch", fontSize: "18px", lineHeight: "1.5" }}>
            Studio is open now. The rest of Zebraish is being built in the open.
          </p>
        </div>
        <div data-rise="1" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <div
            style={{
              flex: "5 1 220px",
              boxSizing: "border-box",
              minHeight: "clamp(220px, 27vw, 390px)",
              padding: "26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "28px",
              background: "#0a0a0b",
              color: "#f4f5f5",
              border: "2px solid #0a0a0b",
            }}
          >
            <span style={{ fontSize: "16px", fontWeight: "700" }}>Live today</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h3
                style={{ margin: "0", fontSize: "clamp(52px, 7vw, 100px)", fontWeight: "900", fontStretch: "125%", lineHeight: ".95", letterSpacing: "-.03em" }}
              >
                Studio
              </h3>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.45", maxWidth: "30ch" }}>We build your website, app, brand or automation.</p>
            </div>
          </div>
          <div
            style={{
              flex: "2.6 1 220px",
              boxSizing: "border-box",
              minHeight: "clamp(220px, 27vw, 390px)",
              padding: "26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "28px",
              background: "#f4f5f5",
              color: "#0a0a0b",
              border: "2px solid #0a0a0b",
            }}
          >
            <span style={{ fontSize: "16px", fontWeight: "700" }}>In development</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h3 style={{ margin: "0", fontSize: "36px", fontWeight: "900", fontStretch: "88%", lineHeight: ".95", letterSpacing: "-.03em" }}>The Board</h3>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.45", maxWidth: "30ch" }}>Where businesses launch and hear from customers.</p>
            </div>
          </div>
          <div
            style={{
              flex: "2.2 1 220px",
              boxSizing: "border-box",
              minHeight: "clamp(220px, 27vw, 390px)",
              padding: "26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "28px",
              background: "#f4f5f5",
              color: "#0a0a0b",
              border: "2px solid #0a0a0b",
            }}
          >
            <span style={{ fontSize: "16px", fontWeight: "700" }}>In development</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h3 style={{ margin: "0", fontSize: "36px", fontWeight: "900", fontStretch: "88%", lineHeight: ".95", letterSpacing: "-.03em" }}>Fashion</h3>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.45", maxWidth: "30ch" }}>Clothing inspired by the animal world.</p>
            </div>
          </div>
          <div
            style={{
              flex: "1.7 1 220px",
              boxSizing: "border-box",
              minHeight: "clamp(220px, 27vw, 390px)",
              padding: "26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "28px",
              background: "#f4f5f5",
              color: "#0a0a0b",
              border: "2px solid #0a0a0b",
            }}
          >
            <span style={{ fontSize: "16px", fontWeight: "700" }}>On the roadmap</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <h3 style={{ margin: "0", fontSize: "36px", fontWeight: "900", fontStretch: "88%", lineHeight: ".95", letterSpacing: "-.03em" }}>ZELM</h3>
              <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.45", maxWidth: "30ch" }}>Zebraish El Mundo. The culture side.</p>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px 64px", fontSize: "18px", lineHeight: "1.5" }}>
          <p id="collaborate" style={{ flex: "1 1 300px", margin: "0" }}>
            <strong>Collaborate.</strong>
            {" Bring us clients and earn commission. "}
            <a href="/collaborate" style={{ color: "#0a0a0b", fontWeight: "700", display: "inline-block", padding: "10px 0" }}>
              Apply to collaborate
            </a>
          </p>
          <p style={{ flex: "1 1 300px", margin: "0" }}>
            <strong>HenkoGen, our AI partner.</strong>
            {" We build the product, they build the intelligence behind it. "}
            <a href="https://henkogen.vercel.app" style={{ color: "#0a0a0b", fontWeight: "700", display: "inline-block", padding: "10px 0" }}>
              Visit HenkoGen
            </a>
          </p>
        </div>
      </section>
      <section aria-label="Start a project" style={{ position: "relative", overflow: "hidden", background: "#ff8fc4", color: "#0a0a0b" }}>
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
              fontSize: "clamp(60px, 12vw, 180px)",
              fontStretch: "112%",
              lineHeight: ".88",
            }}
          >
            Say hello.
          </h2>
          <div style={{ pointerEvents: "auto" }}>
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
                background: "#0a0a0b",
                color: "#f4f5f5",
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
          data-pile="mix"
          aria-hidden="true"
          style={{ position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "2" }}
        ></canvas>
      </section>
      <Footer />
      <a className="next" href="/" style={{ background: "#0a0a0b", color: "#f4f5f5", textDecoration: "none", borderTop: "1px solid #3a3b3d" }}>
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
                fontStretch: "75%",
                lineHeight: ".9",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
              }}
            >
              Home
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
