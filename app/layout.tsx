import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import type { ReactNode } from "react";
import { PresenterPanel } from "@/components/shell/presenter-panel";
import { StoryReady } from "@/components/shell/story-ready";
import { Toasts } from "@/components/ui/toast";
import "../design/tokens.css";
import "./globals.css";

const anek = Anek_Bangla({ subsets: ["latin", "bengali"], variable: "--font-anek" });
const hind = Hind_Siliguri({ subsets: ["latin", "bengali"], weight: ["400", "500", "600"], variable: "--font-hind" });

export const metadata: Metadata = {
  title: { default: "Digital School", template: "%s | Digital School" },
  description: "One school year, planned and kept on track. Prototype with demo data. All people are fictional.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${hind.variable}`}>
      <body>
        <StoryReady>
          {children}
          <PresenterPanel />
        </StoryReady>
        <Toasts />
      </body>
    </html>
  );
}
