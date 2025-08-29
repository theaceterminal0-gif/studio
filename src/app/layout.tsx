import type { Metadata } from "next";
import { PT_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const ptSans = PT_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pt-sans",
});

export const metadata: Metadata = {
  title: "Yatra Suraksha - Bus Booking Request System",
  description:
    "Request and book bus tickets in Nepal with a unique seat request system. Yatra Suraksha ensures a smooth journey.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${ptSans.variable} font-body antialiased`}>
        <div className="relative flex min-h-screen flex-col bg-background">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
