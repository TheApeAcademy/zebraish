// Spanish for the public site. Pages are written in English inline, and each
// rendered tree is passed through translateTree(): any text (and placeholder /
// aria-label / title / alt) that matches an English entry in ES is swapped for
// its Spanish. An element with a data-es attribute uses that value directly.
// The language is the site-wide one (zb_lang cookie, LanguageProvider).
import { cloneElement, isValidElement } from "react";
import { ES, ES_PATTERNS } from "./es";
import type { Lang } from "@/lib/i18n/dictionary";

const ATTRS = ["placeholder", "aria-label", "title", "alt"] as const;

// Same entries keyed with runs of whitespace collapsed, for text whose spacing differs.
const ES_LOOSE = new Map(Object.entries(ES).map(([k, v]) => [k.replace(/\s+/g, " "), v]));

/** English text to Spanish when the site is in Spanish; anything unknown is returned as is. */
export function tr(s: string, lang: Lang): string {
  if (lang !== "es" || !s) return s;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  const core = m ? m[2] : s;
  if (!core) return s;
  let hit: string | undefined = ES[core] ?? ES_LOOSE.get(core.replace(/\s+/g, " "));
  if (hit === undefined) {
    for (const [re, rep] of ES_PATTERNS) {
      const g = re.exec(core);
      if (g) {
        // $1 keeps a captured part as is; $T1 translates it too.
        hit = rep.replace(/\$(T?)(\d)/g, (_, t: string, i: string) => (t ? tr(g[+i] ?? "", lang) : g[+i] ?? ""));
        break;
      }
    }
  }
  return hit === undefined ? s : (m ? m[1] : "") + hit + (m ? m[3] : "");
}

function walkChildren(c: unknown, lang: Lang): unknown {
  if (Array.isArray(c)) {
    let changed = false;
    const out = c.map((x) => {
      const y = walk(x, lang);
      if (y !== x) changed = true;
      return y;
    });
    return changed ? out : c;
  }
  return walk(c, lang);
}

function walk(n: unknown, lang: Lang): unknown {
  if (typeof n === "string") return tr(n, lang);
  if (Array.isArray(n)) return walkChildren(n, lang);
  if (!isValidElement(n)) return n;
  if (n.type === "style" || n.type === "script") return n;
  const p = n.props as Record<string, unknown>;
  let patch: Record<string, unknown> | null = null;
  for (const a of ATTRS) {
    const v = p[a];
    if (typeof v === "string") {
      const t = tr(v, lang);
      if (t !== v) (patch ??= {})[a] = t;
    }
  }
  let kids: unknown = p.children;
  if (typeof p["data-es"] === "string" && (typeof kids === "string" || typeof kids === "number")) {
    kids = p["data-es"];
  } else if (kids !== undefined && !p.dangerouslySetInnerHTML) {
    kids = walkChildren(kids, lang);
  }
  if (kids === p.children && !patch) return n;
  // Children go back as arguments, as JSX passes them, so React does not ask for keys.
  if (kids !== p.children && Array.isArray(kids)) return cloneElement(n, patch ?? {}, ...kids);
  if (kids !== p.children) return cloneElement(n, patch ?? {}, kids as React.ReactNode);
  return cloneElement(n, patch ?? {});
}

/** Translates a rendered tree into `lang` (no-op in English). */
export function translateTree<T>(node: T, lang: Lang): T {
  return lang === "es" ? (walk(node, lang) as T) : node;
}
