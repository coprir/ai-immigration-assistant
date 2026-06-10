import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VisaPilot — Your AI Immigration Co-Pilot for Cyprus",
  description:
    "Visas, permits, renewals and compliance — simplified by AI. Personalized checklists, document analysis, deadline tracking and verified lawyers. Cyprus today; EU, UK, UAE, Canada and US next.",
  keywords: ["Cyprus visa", "digital nomad visa", "work permit Cyprus", "immigration AI", "pink slip Cyprus"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
