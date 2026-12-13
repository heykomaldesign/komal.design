import type { Metadata } from "next";
import SmoothAnchors from "@/components/SmoothAnchors";
import ScrollRefresh from "@/components/ScrollRefresh";
import PageTransition from "@/components/PageTransition";
import CustomCursor from "@/components/CustomCursor";
import { Archivo, Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// IBM Plex Serif (SIL OFL 1.1) — files live in /public/fonts.
const editorial = localFont({
  src: [
    { path: "../public/fonts/IBMPlexSerif-Thin.ttf", weight: "100", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-ThinItalic.ttf", weight: "100", style: "italic" },
    { path: "../public/fonts/IBMPlexSerif-ExtraLight.ttf", weight: "200", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-ExtraLightItalic.ttf", weight: "200", style: "italic" },
    { path: "../public/fonts/IBMPlexSerif-Light.ttf", weight: "300", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-LightItalic.ttf", weight: "300", style: "italic" },
    { path: "../public/fonts/IBMPlexSerif-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-Italic.ttf", weight: "400", style: "italic" },
    { path: "../public/fonts/IBMPlexSerif-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-MediumItalic.ttf", weight: "500", style: "italic" },
    { path: "../public/fonts/IBMPlexSerif-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-SemiBoldItalic.ttf", weight: "600", style: "italic" },
    { path: "../public/fonts/IBMPlexSerif-Bold.ttf", weight: "700", style: "normal" },
    { path: "../public/fonts/IBMPlexSerif-BoldItalic.ttf", weight: "700", style: "italic" },
  ],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Komal.Design — Brands & startups that stand bold",
  description:
    "UI/UX, web design & development, and branding for brands and startups.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} ${editorial.variable}`}>
      <body>
        <SmoothAnchors />
        <ScrollRefresh />
        <PageTransition />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
