"use client";

// Work: all 15 projects, big.
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { translateTree } from "@/lib/zebraish/i18n";
import { SITES } from "@/lib/zebraish/live-projects";
import { Film } from "./BottleFilm";
import { Footer, Header, useEffects } from "./frame";
import { IDAKE } from "./IdakeSection";
import { wrap } from "./ui";

export function WorkPage() {
  const { lang } = useLanguage();
  const root = useEffects({ shots: SITES.map((s) => s.img) });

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
        style={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "1440px",
          margin: "0 auto",
          paddingLeft: "clamp(20px, 4.4vw, 64px)",
          paddingRight: "clamp(20px, 4.4vw, 64px)",
          paddingTop: "clamp(150px, 15vw, 230px)",
          paddingBottom: "clamp(48px, 6vw, 96px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "24px 48px",
        }}
      >
        <h1
          style={{
            margin: "0",
            fontSize: "clamp(92px, 24vw, 372px)",
            fontWeight: "900",
            fontStretch: "125%",
            lineHeight: ".76",
            letterSpacing: "-.055em",
            marginLeft: "-.05em",
          }}
        >
          Work
        </h1>
        <p style={{ margin: "0", maxWidth: "24ch", fontSize: "21px", lineHeight: "1.45", fontWeight: "500" }}>
          15 sites, all live. Built by the founder, some before Zebraish Studio had a name.
        </p>
      </section>
      <section
        aria-label="Projects"
        data-linem=""
        data-line="1.03,.01 .62,.05 .46,.13 .55,.24 .30,.33 .48,.45 .60,.55 .44,.66 .52,.78 .72,.88 .94,.955"
        style={{ position: "relative", overflow: "hidden" }}
      >
        <div style={{ ...wrap, position: "relative", zIndex: 1, paddingBottom: "clamp(48px, 6vw, 96px)" }}>
          <div className="card" data-in="1">
            <Film
              className="ifilm"
              href={IDAKE}
              poster="/zb/work/idake-film.webp"
              label="A 17-second film of the Idake headphones: four colours, then they come apart and go back together"
              small="/zb/work/idake-small.mp4"
              large="/zb/work/idake.mp4"
            />
            <a href={IDAKE} target="_blank" rel="noopener" style={{ display: "block", color: "inherit", textDecoration: "none", background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>IDAKE</b>
                    <b aria-hidden="true">IDAKE</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#8f1409",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  3D concept
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "52ch" }}>Headphones you fly through, take apart and listen to. Our own idea, start to finish.</p>
            </a>
          </div>
        </div>
        <div
          className="grid2"
          style={{
            boxSizing: "border-box",
            width: "100%",
            maxWidth: "1440px",
            margin: "0 auto",
            paddingLeft: "clamp(20px, 4.4vw, 64px)",
            paddingRight: "clamp(20px, 4.4vw, 64px)",
            position: "relative",
            zIndex: "1",
            paddingBottom: "clamp(120px, 15vw, 220px)",
          }}
        >
          <a className="card" data-in="1" href="https://reverie-salon.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "1 / 1", background: "#d3a464" }}>
              <img src="/zb/site/reverie.webp" alt="REVERIE website" style={{ objectPosition: "0 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>REVERIE</b>
                    <b aria-hidden="true">REVERIE</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#d3a464",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Beauty
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A luxury salon with services, team and booking.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://champzz.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#2f4bff" }}>
              <img src="/zb/site/champzz.webp" alt="CHAMPZZ website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>CHAMPZZ</b>
                    <b aria-hidden="true">CHAMPZZ</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#2f4bff",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Children’s ministry
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>
                One world for a whole kids’ team: clubhouse, crew and safety tools.
              </p>
            </div>
          </a>
          <a className="card" data-in="1" href="/work/maliks-aroma">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#d9b23a" }}>
              <img src="/zb/site/malik.webp" alt="MALIK’S AROMA website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>MALIK’S AROMA</b>
                    <b aria-hidden="true">MALIK’S AROMA</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#d9b23a",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Fragrance
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A London house of 44 oud oils, with a bottle you can pick up.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://hot-chef.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#ff5a1f" }}>
              <img src="/zb/site/hotchef.webp" alt="HOT CHEF website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>HOT CHEF</b>
                    <b aria-hidden="true">HOT CHEF</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#ff5a1f",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Food and drink
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A Nigerian kitchen with its menu and ordering online.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://doberman-kappa.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "1 / 1", background: "#8a2f12" }}>
              <img src="/zb/site/doberman.webp" alt="DOBERMAN website" style={{ objectPosition: "50% 20%" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>DOBERMAN</b>
                    <b aria-hidden="true">DOBERMAN</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#8a2f12",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Brand
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A dark, high-impact brand site.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://this-or-that-fawn-rho.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "1 / 1", background: "#1667f0" }}>
              <img src="/zb/site/thisorthat.webp" alt="THIS OR THAT website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>THIS OR THAT</b>
                    <b aria-hidden="true">THIS OR THAT</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#1667f0",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Product
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>
                Two options, one tap, and you see what everyone picked.
              </p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://noir-atelier-clothing.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#ece7da" }}>
              <img src="/zb/site/noir.webp" alt="NOIR ATELIER website" style={{ objectPosition: "0 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>NOIR ATELIER</b>
                    <b aria-hidden="true">NOIR ATELIER</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#ece7da",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Apparel
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A quiet, editorial storefront for ready-to-wear.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://malaak-abaya.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#1f5a52" }}>
              <img src="/zb/site/malaak.webp" alt="MALAAK website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>MALAAK</b>
                    <b aria-hidden="true">MALAAK</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#1f5a52",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Modest fashion
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>Luxury abayas, with ordering on WhatsApp.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://shadow-rho-three.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#c8f52a" }}>
              <img src="/zb/site/shadowz.webp" alt="SHADOWZ website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>SHADOWZ</b>
                    <b aria-hidden="true">SHADOWZ</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#c8f52a",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Urban tech
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A smart map of urban art.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://cct-rho.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#8a2be2" }}>
              <img src="/zb/site/mfm.webp" alt="MFM website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>MFM</b>
                    <b aria-hidden="true">MFM</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#8a2be2",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Children’s ministry
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A bright home for the MFM children’s ministry.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://deploy-1-p1ke.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "1 / 1", background: "#12803f" }}>
              <img src="/zb/site/ape.webp" alt="APE ACADEMY website" style={{ objectPosition: "50% 50%" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>APE ACADEMY</b>
                    <b aria-hidden="true">APE ACADEMY</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#12803f",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Education
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>An education platform with a strong identity.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://pm-portfolio-steel-rho.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#58c7ff" }}>
              <img src="/zb/site/pm.webp" alt="PM PORTFOLIO website" style={{ objectPosition: "12% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>PM PORTFOLIO</b>
                    <b aria-hidden="true">PM PORTFOLIO</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#58c7ff",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Tech
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>The portfolio of a product and frontend builder.</p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://christain-ten.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#ff7ab8" }}>
              <img src="/zb/site/prieto.webp" alt="CHRTT.PRIETO website" style={{ objectPosition: "50% 0" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>CHRTT.PRIETO</b>
                    <b aria-hidden="true">CHRTT.PRIETO</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#ff7ab8",
                    color: "#0a0a0b",
                    whiteSpace: "nowrap",
                  }}
                >
                  Creator
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>
                Portfolio of a Barcelona fashion and lifestyle creator.
              </p>
            </div>
          </a>
          <a className="card" data-in="1" href="https://noel-gift-umber.vercel.app" target="_blank" rel="noopener">
            <div className="cpic" data-bend="1" style={{ aspectRatio: "4 / 3", background: "#1c2a4a" }}>
              <img src="/zb/site/noel.webp" alt="NOEL website" style={{ objectPosition: "50% 40%" }} />
            </div>
            <div style={{ background: "#f4f5f5" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "20px", paddingTop: "20px" }}>
                <span style={{ fontSize: "clamp(30px, 3.400vw, 52px)", fontWeight: "900", fontStretch: "112%", letterSpacing: "-.03em", wordSpacing: ".06em" }}>
                  <span className="roll">
                    <b>NOEL</b>
                    <b aria-hidden="true">NOEL</b>
                  </span>
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    padding: "7px 14px",
                    borderRadius: "99px",
                    background: "#1c2a4a",
                    color: "#f4f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  Gift
                </span>
              </div>
              <p style={{ margin: "8px 0 0", fontSize: "18px", lineHeight: "1.5", maxWidth: "42ch" }}>A Christmas gift you send as a link: a sleigh drops it, they pull the ribbon.</p>
            </div>
          </a>
        </div>
      </section>
      <section aria-label="Start a project" style={{ position: "relative", overflow: "hidden", background: "#ffd43a", color: "#0a0a0b" }}>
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
            You’re next.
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
          data-pile="work"
          aria-hidden="true"
          style={{ position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "2" }}
        ></canvas>
      </section>
      <Footer />
      <a className="next" href="/3d" style={{ background: "#0a0a0b", color: "#f4f5f5", textDecoration: "none", borderTop: "1px solid #3a3b3d" }}>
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
                fontStretch: "100%",
                lineHeight: ".9",
                letterSpacing: "-.03em",
                wordSpacing: ".06em",
              }}
            >
              3D worlds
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
