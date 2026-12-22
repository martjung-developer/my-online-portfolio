import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { site } from "@/data/site";
import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  style: "normal",
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

const poppinsItalic = Poppins({
  weight: ["400", "500", "600"],
  style: "italic",
  subsets: ["latin"],
  variable: "--font-poppins-italic",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: site.pageTitle,
  description: site.heroDescription,
  icons: {
    icon: "/images/logos/app-icon.png",
    apple: "/images/logos/apple-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${poppins.variable} ${poppinsItalic.variable}`}>
      <body><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
