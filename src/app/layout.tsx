import type { Metadata, Viewport } from "next";
import { Oxanium, Saira } from "next/font/google";
import { profile } from "@/lib/content";
import "./globals.css";

const display = Oxanium({ subsets: ["latin"], variable: "--display" });
const body = Saira({ subsets: ["latin"], variable: "--body" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Prashant Aditya, software engineer";
const description = "Backend systems and generative AI in Python. A RAG platform made 12x faster at 94.4% accuracy, an LLM compliance service, and Sift, a self-hosted research engine.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  authors: [{ name: profile.name }],
  alternates: { canonical: "/" },
  openGraph: { type: "profile", url: "/", siteName: profile.name, title, description },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#01060d", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
