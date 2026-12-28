import type { Metadata } from "next";
import { Poppins, Geist } from "next/font/google";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { site } from "@/data/site";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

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

const splashGateScript = `(function(){try{var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(r)return;var p=window.location.pathname;if(p==="/quick"||p.indexOf("/quick/")===0)return;if(window.location.hash)return;var q=window.location.search.indexOf("splash=1")!==-1;var v=window.sessionStorage.getItem("portfolio-visited");if(q||!v)document.documentElement.dataset.splash="active";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={cn(poppins.variable, poppinsItalic.variable, "font-sans", geist.variable)}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashGateScript }} />
      </head>
      <body><ThemeProvider><SmoothScroll>{children}</SmoothScroll></ThemeProvider></body>
    </html>
  );
}
