import type { Metadata } from "next";
import { TrackPage } from "@/components/site/TrackPage";
import { siteMeta } from "@/lib/zebraish/meta";

export const generateMetadata = async (): Promise<Metadata> => ({
  ...(await siteMeta("/track", {
    en: ["Track your project · Zebraish Studio", "See how far your project is, what happens next and message us."],
    es: ["Sigue tu proyecto · Zebraish Studio", "Mira cómo va tu proyecto, qué viene ahora y escríbenos."],
  })),
  referrer: "no-referrer", // private links carry a token
});

export default async function Page({ searchParams }: PageProps<"/track">) {
  const { token } = await searchParams;
  return <TrackPage token={typeof token === "string" ? token : undefined} />;
}
