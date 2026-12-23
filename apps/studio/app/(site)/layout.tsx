import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ARRIVE } from "@/components/site/arrive";
import "./site.css";

// The public site: Home, Work, 3D, About, Start and Track. Styles are inline plus site.css; no Tailwind here.
const archivo = Archivo({ subsets: ["latin", "latin-ext"], weight: "variable", axes: ["wdth"], display: "swap" });

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: "Zebraish Studio", type: "website", images: [{ url: "/zb/site/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/zb/site/og.jpg"] },
};
export const viewport: Viewport = { themeColor: "#0a0a0b" };

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={archivo.className}>
      <script dangerouslySetInnerHTML={{ __html: ARRIVE }} />
      {children}
    </div>
  );
}
