import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ProgressProvider } from "@/components/ProgressProvider";
import PwaRegister from "@/components/PwaRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Codexa - Learn. Code. Experiment. Build.",
  description:
    "Platform belajar programming interaktif: belajar HTML, CSS, dan JavaScript sambil langsung menulis kode di dalam satu tempat.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Codexa",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0091ff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <PwaRegister />
        <ProgressProvider>{children}</ProgressProvider>
      </body>
    </html>
  );
}
