import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GEO Dashboard",
  description: "Generative Engine Optimization — AI Search Visibility Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
