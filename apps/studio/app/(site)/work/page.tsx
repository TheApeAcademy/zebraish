import type { Metadata } from "next";
import { WorkPage } from "@/components/site/WorkPage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = (): Promise<Metadata> =>
  siteMeta("/work", {
    en: ["Work · Zebraish Studio", "14 sites, all live: fashion, food, beauty, education and more. Open any of them."],
    es: ["Trabajos · Zebraish Studio", "14 webs, todas en vivo: moda, comida, belleza, educación y más. Abre la que quieras."],
  });

export default function Page() {
  return <WorkPage />;
}
