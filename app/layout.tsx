import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { RoadmapProvider } from "./roadmap-context";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Roadmap Maker",
  description: "Создание дорожной карты продукта",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <body className={`${inter.className} antialiased min-h-screen`}>
        <RoadmapProvider>{children}</RoadmapProvider>
      </body>
    </html>
  );
}
