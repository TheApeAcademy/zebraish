import type { Metadata } from "next";
import { getServerLang } from "@/lib/i18n/server";

/** Title, description and share text for a page, in the visitor's language. */
export async function siteMeta(path: string, text: { en: [string, string]; es: [string, string] }): Promise<Metadata> {
  const [title, description] = text[(await getServerLang()) === "es" ? "es" : "en"];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "Zebraish Studio", type: "website", images: [{ url: "/zb/site/og.jpg", width: 1200, height: 630 }] },
  };
}
