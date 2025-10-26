import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Greenline - Carbon from Spend",
  description:
    "Estimate your carbon footprint from business spending. Greenline turns your card and vendor spend into CO₂e estimates you can test, tune, and improve.",
  keywords: [
    "carbon footprint",
    "sustainability",
    "business spending",
    "emissions",
    "CO2",
    "environmental impact",
  ],
  authors: [{ name: "Greenline" }],
  creator: "Greenline",
  publisher: "Greenline",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://greenline.example",
    title: "Greenline - Carbon from Spend",
    description:
      "Estimate your carbon footprint from business spending. Greenline turns your card and vendor spend into CO₂e estimates you can test, tune, and improve.",
    siteName: "Greenline",
  },
  twitter: {
    card: "summary_large_image",
    title: "Greenline - Carbon from Spend",
    description:
      "Estimate your carbon footprint from business spending. Greenline turns your card and vendor spend into CO₂e estimates you can test, tune, and improve.",
  },
  alternates: {
    canonical: "https://greenline.example",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
