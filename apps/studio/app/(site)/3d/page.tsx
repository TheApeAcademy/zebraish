import type { Metadata } from "next";
import { ThreeDPage } from "@/components/site/ThreeDPage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = (): Promise<Metadata> =>
  siteMeta("/3d", {
    en: ["3D websites · Zebraish Studio", "Bespoke 3D for the browser: products you can turn, stories that move and worlds to walk through."],
    es: ["Webs 3D · Zebraish Studio", "3D a medida para el navegador: productos que se giran, historias que se mueven y mundos que se recorren."],
  });

export default function Page() {
  return <ThreeDPage />;
}
