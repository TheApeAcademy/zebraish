import type { CSSProperties } from "react";

// Pieces shared by the Start and Track pages.
export const INK = "#0a0a0b";
export const PAPER = "#f4f5f5";

export const wrap: CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  maxWidth: 1440,
  margin: "0 auto",
  paddingLeft: "clamp(20px, 4.4vw, 64px)",
  paddingRight: "clamp(20px, 4.4vw, 64px)",
};

export const page: CSSProperties = {
  position: "relative",
  width: "100%",
  overflowX: "clip",
  fontFamily: "Archivo, 'Arial Black', Arial, sans-serif",
  fontStretch: "100%",
};

export const h1: CSSProperties = { margin: 0, fontWeight: 900, lineHeight: 0.95, letterSpacing: "-.03em", wordSpacing: ".06em" };
export const h2: CSSProperties = { margin: 0, fontSize: 26, fontWeight: 900, letterSpacing: "-.02em" };

export const field = (fg = INK): CSSProperties => ({
  boxSizing: "border-box",
  width: "100%",
  height: 58,
  padding: 0,
  border: 0,
  borderBottom: `3px solid ${fg}`,
  borderRadius: 0,
  background: "transparent",
  color: fg,
  font: "inherit",
  fontSize: 21,
  fontWeight: 500,
});

export const pill = (bg = INK, fg = PAPER): CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box",
  minHeight: 58,
  padding: "0 32px",
  border: 0,
  borderRadius: 99,
  background: bg,
  color: fg,
  font: "inherit",
  fontSize: 17,
  fontWeight: 700,
  textDecoration: "none",
  whiteSpace: "nowrap",
  cursor: "pointer",
});

export const textButton = (fg = INK): CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 48,
  padding: 0,
  border: 0,
  background: "transparent",
  color: fg,
  font: "inherit",
  fontSize: 17,
  fontWeight: 700,
  textDecoration: "underline",
  textUnderlineOffset: 5,
  cursor: "pointer",
});

const SIGNS: Record<string, string> = { EUR: "€", GBP: "£", USD: "$", NGN: "₦" };

export function money(n: number, lang: "en" | "es", currency = "EUR") {
  const sign = SIGNS[currency] ?? currency;
  return lang === "es" ? `${Math.round(n).toLocaleString("es-ES")} ${sign}` : sign + Math.round(n).toLocaleString("en-US");
}

// The client's private project link, remembered on this device only.
const TOKEN_KEY = "zb-track-token";
export function rememberToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage blocked: a convenience only */
  }
}
export function recallToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}
