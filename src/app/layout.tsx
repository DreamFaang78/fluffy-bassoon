import type { Metadata } from "next";
import { Inter, Poppins, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "uPVC Windows, Doors & Aluminium Systems Manufacturer in Deoghar | NicWin",
  description: "NicWin Deoghar, Jharkhand based manufacturer hai jo Bihar-Jharkhand ke builders, contractors, architects aur premium homes ke liye uPVC windows, uPVC doors, aluminium systems aur steel doors provide karta hai. Free factory quote lein.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-slate-800 bg-white font-inter">
        {children}
      </body>
    </html>
  );
}
