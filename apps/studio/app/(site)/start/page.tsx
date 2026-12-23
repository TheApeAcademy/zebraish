import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StartPage } from "@/components/site/StartPage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = (): Promise<Metadata> =>
  siteMeta("/start", {
    en: ["Start a project · Zebraish Studio", "Tell us what you need, see your estimate as you choose, and get one flat price within 48 hours."],
    es: ["Empieza un proyecto · Zebraish Studio", "Cuéntanos qué necesitas, mira tu estimación mientras eliges y recibe un precio cerrado en 48 horas."],
  });

export default async function Page({ searchParams }: PageProps<"/start">) {
  const { token, payment, type } = await searchParams;
  // Saved projects (and the Flutterwave callback) resume in the Configurator.
  if (typeof token === "string") {
    const qs = new URLSearchParams({ token, ...(typeof payment === "string" ? { payment } : {}) });
    redirect(`/start/resume?${qs}`);
  }
  return <StartPage type={typeof type === "string" ? type : undefined} />;
}
