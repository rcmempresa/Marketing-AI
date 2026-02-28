import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Marketing AI - Plataforma de Marketing Autónomo",
  description: "Crie campanhas de marketing com IA em minutos. Meta Ads, Google Ads e TikTok Ads automatizados.",
  keywords: "marketing IA, Meta Ads, Google Ads, TikTok Ads, automação marketing",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
