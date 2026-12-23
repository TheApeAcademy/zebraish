"use client";

// One-time notice that the site only stores technical/preference data (no
// consent needed under LSSI art. 22.2), linking to the cookie policy. Inline
// styles because it sits on both the Tailwind portal and the design pages.
import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

const KEY = "zb-cookie-notice";

function seenBefore(): boolean {
  try {
    return !!localStorage.getItem(KEY);
  } catch {
    return true; // storage blocked: skip the notice rather than nag every visit
  }
}

const noop = () => () => {};

export function CookieNotice() {
  const { lang } = useLanguage();
  // The project form has its own bar at the bottom, which this would cover on phones.
  const covers = usePathname() === "/start";
  // Hidden on the server and until the browser says it hasn't been seen.
  const seen = useSyncExternalStore(noop, seenBefore, () => true);
  const [dismissed, setDismissed] = useState(false);
  const show = !seen && !dismissed && !covers;

  if (!show) return null;
  const es = lang === "es";
  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* storage blocked: just hide it for this visit */
    }
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label={es ? "Aviso de cookies" : "Cookie notice"}
      style={{
        position: "fixed", left: 0, bottom: 0, zIndex: 9000, width: "min(460px, 100vw)", boxSizing: "border-box",
        display: "flex", alignItems: "center", gap: 18, padding: "18px 20px", background: "#ffd43a", color: "#0a0a0b",
        fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 15, lineHeight: 1.4,
      }}
    >
      <span style={{ flex: 1 }}>
        {es
          ? "Solo usamos cookies técnicas para que la web funcione y recuerde tus preferencias. Sin publicidad ni rastreo. "
          : "We only use technical cookies so the site works and remembers your preferences. No ads, no tracking. "}
        <a href="/cookies" style={{ color: "inherit", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: 3 }}>
          {es ? "Más información" : "Learn more"}
        </a>
      </span>
      <button
        type="button"
        onClick={dismiss}
        style={{ flexShrink: 0, minHeight: 44, background: "#0a0a0b", color: "#f4f5f5", border: 0, borderRadius: 99, padding: "0 20px", font: "inherit", fontWeight: 700, cursor: "pointer" }}
      >
        {es ? "Entendido" : "Got it"}
      </button>
    </div>
  );
}
