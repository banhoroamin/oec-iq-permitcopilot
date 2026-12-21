import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OEC-IQ | PermitCopilot — Oceanic Environmental Cables GmbH",
  description:
    "AI Regulatory Copilot, Shore-End Lease Liability Tracker & Basel/UNCLOS Compliance Platform for Oceanic Environmental Cables GmbH (C/S Elli F).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
