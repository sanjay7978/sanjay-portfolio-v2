import type { Metadata, Viewport } from "next";
import { Archivo, Chivo_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { profile } from "@/content/profile";
import { color, cssVariables } from "@/design/tokens";
import { ExperienceMount } from "@/webgl/ExperienceMount";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const chivoMono = Chivo_Mono({
  subsets: ["latin"],
  variable: "--font-chivo-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: profile.name,
  description: profile.oneLiner,
};

export const viewport: Viewport = {
  themeColor: color.obsidian,
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${chivoMono.variable}`}>
      <body>
        <ExperienceMount />
        {/* React hoists this into <head>; the tokens are static and authored in this repo. */}
        <style href="design-tokens" precedence="high">
          {cssVariables()}
        </style>
        <SkipLink />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
