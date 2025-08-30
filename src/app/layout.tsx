
import type { Metadata, Viewport } from "next";
import { PT_Sans } from "next/font/google";
import "./globals.css";
import { AppBody } from "@/components/layout/app-body";

const ptSans = PT_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pt-sans",
});

export const metadata: Metadata = {
  title: "YATRI-G - Bus Booking Request System",
  description:
    "Request and book bus tickets in Nepal with a unique seat request system. YATRI-G ensures a smooth journey.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={`${ptSans.variable} font-body antialiased`}>
        <AppBody>{children}</AppBody>
      </body>
    </html>
  );
}
