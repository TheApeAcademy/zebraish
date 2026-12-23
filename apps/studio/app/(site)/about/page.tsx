import type { Metadata } from "next";
import { AboutPage } from "@/components/site/AboutPage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = (): Promise<Metadata> =>
  siteMeta("/about", {
    en: ["About · Zebraish Studio", "No templates. No agency bloat. You work with the founder directly, and the code is yours."],
    es: ["Sobre nosotros · Zebraish Studio", "Sin plantillas ni agencia de por medio. Trabajas directamente con quien lo fundó, y el código es tuyo."],
  });

export default function Page() {
  return <AboutPage />;
}
