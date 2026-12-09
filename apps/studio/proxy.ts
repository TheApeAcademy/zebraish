import { NextResponse, type NextRequest } from "next/server";
import { COLLAB_COOKIE_NAME } from "@/lib/collaborator-cookie";
import { DEFAULT_LANG, LANG_COOKIE } from "@/lib/i18n/dictionary";
import { getPitch } from "@/lib/zebraish/pitches";

export function proxy(request: NextRequest) {
  // ?lang=en / ?lang=es on any page (links in pitch emails) sets the site
  // language and reloads the same page without the parameter, so the choice
  // sticks like the header toggle.
  const lang = request.nextUrl.searchParams.get("lang");
  if (lang === "en" || lang === "es") {
    const url = request.nextUrl.clone();
    url.searchParams.delete("lang");
    const res = NextResponse.redirect(url);
    res.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }

  // A pitch page is written in its prospect's language. A first visit (no
  // language chosen yet) takes that language, so a Spanish pitch from an email
  // link doesn't open in the English default. A visitor who already picked one keeps it.
  const pitchSlug = /^\/p\/([^/]+)\/?$/.exec(request.nextUrl.pathname)?.[1];
  if (pitchSlug && !request.cookies.get(LANG_COOKIE)) {
    const pitchLang = getPitch(pitchSlug)?.lang;
    if (pitchLang && pitchLang !== DEFAULT_LANG) {
      const url = request.nextUrl.clone();
      url.searchParams.set("lang", pitchLang);
      return NextResponse.redirect(url);
    }
  }

  // Collaborators authenticate with a private access code (a cookie), not a
  // Supabase Auth session — no accounts, no email confirmation. This only
  // checks cookie presence; the layout validates the code itself (correct,
  // active) against the database on every request.
  if (request.nextUrl.pathname.startsWith("/dashboard") && !request.cookies.get(COLLAB_COOKIE_NAME)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Every page, but not Next's own files, API routes or static assets.
  matcher: ["/((?!_next/|api/|.*\\.(?:png|jpe?g|gif|svg|webp|ico|glb|mp3|mp4|js|css|txt|xml|json|woff2?)$).*)"],
};
