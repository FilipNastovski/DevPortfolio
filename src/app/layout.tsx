import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Filip Nastovski — Developer Portfolio",
  description:
    "CS&E student passionate about Web Dev, AI Systems, Agentic Workflows, and Open Source. Based in Skopje, North Macedonia.",
  openGraph: {
    title: "Filip Nastovski — Developer Portfolio",
    description:
      "CS&E student passionate about Web Dev, AI Systems, Agentic Workflows, and Open Source.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="min-h-screen bg-background text-foreground">
        <div className="mesh-gradient" />
        {children}
      </body>
    </html>
  );
}
