import type { Metadata } from "next";
import { Allura, Barlow, Playfair_Display, Poppins } from "next/font/google";
import SiteHeader from "./components/SiteHeader";
import "./globals.css";
import "./typography.css";

const poppins = Poppins({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const barlow = Barlow({
  weight: ["300", "400", "500", "600", "800"],
  subsets: ["latin"],
  variable: "--font-barlow",
  display: "swap",
});

const playfair = Playfair_Display({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-quote",
  display: "swap",
});

const allura = Allura({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-allura",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Poetry Designs",
  description: "Sculpting Stanzas. Curated architectural estates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlow.variable} ${playfair.variable} ${allura.variable} ${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
