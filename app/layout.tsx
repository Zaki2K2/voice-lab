import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/state";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  title: "Voice Lab",
  description: "A step-by-step teaching app for digital audio and voice agents (sampling, PCM, mu-law, loudness, resampling), in Simple English and Roman Urdu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
