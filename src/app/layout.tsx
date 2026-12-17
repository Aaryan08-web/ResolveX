import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Noto_Sans_Devanagari,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { LanguageProvider } from "@/components/shared/LanguageProvider";
import { AccessibilityProvider } from "@/components/accessibility/AccessibilityProvider";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JanSetu — Multilingual Civic Intelligence & Accountability Platform",
    template: "%s | JanSetu",
  },
  description:
    "Every Voice Connected. Every Problem Understood. Report public infrastructure issues in English, Hindi, or Marathi, connect with your community, and track transparent resolution.",
  icons: {
    icon: "/brand/favicon.svg",
    apple: "/brand/app-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakarta.variable} ${notoDevanagari.variable} ${jetbrainsMono.variable} min-h-screen antialiased selection:bg-[#2563EB]/20 selection:text-[#0B1F3A] dark:selection:text-white`}
      >
        <ThemeProvider>
          <AccessibilityProvider>
            <LanguageProvider>{children}</LanguageProvider>
          </AccessibilityProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
