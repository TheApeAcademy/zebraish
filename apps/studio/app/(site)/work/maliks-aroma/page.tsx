import type { Metadata } from "next";
import { MaliksPage } from "@/components/site/MaliksPage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = (): Promise<Metadata> =>
  siteMeta("/work/maliks-aroma", {
    en: ["Malik’s Aroma · Zebraish Studio", "A 3D scroll site for a London house of 44 oud oils, with a bottle you can pick up and turn."],
    es: ["Malik’s Aroma · Zebraish Studio", "Una web 3D para una casa londinense de 44 aceites de oud, con un frasco que se coge y se gira."],
  });

export default function Page() {
  return <MaliksPage />;
}
