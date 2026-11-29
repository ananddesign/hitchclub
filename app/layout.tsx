import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100"),
  title: "Shaadi Posters — Your wedding deserves a cult classic",
  description:
    "Create wedding invitations inspired by Indian cinema, underground music, vintage print culture, and contemporary art.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f4eee3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Self-hosted OFL fonts (see scripts/fetch-fonts.mjs); also inlined into exports. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/fonts/fonts.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
