import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { MockModeBadge } from "@/components/ui/MockModeBadge";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KOKO Pharmacy",
  description:
    "KOKO Pharmacy — prescription dispensing, controlled drugs, inventory, and expiry management for pharmacy staff.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers>{children}</Providers>
        <MockModeBadge />
      </body>
    </html>
  );
}
