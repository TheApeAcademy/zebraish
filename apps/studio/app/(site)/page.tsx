import type { Metadata } from "next";
import { HomePage } from "@/components/site/HomePage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = (): Promise<Metadata> =>
  siteMeta("/", {
    en: ["Zebraish Studio · Websites, apps and 3D, built by hand", "We make websites people stop and play with. Sites, apps and 3D worlds, built by hand for brands that don’t want to look like everyone else."],
    es: ["Zebraish Studio · Webs, apps y 3D hechos a mano", "Hacemos webs con las que la gente se para a jugar. Webs, apps y mundos 3D hechos a mano para marcas que no quieren parecerse a las demás."],
  });

export default function Page() {
  return <HomePage />;
}
