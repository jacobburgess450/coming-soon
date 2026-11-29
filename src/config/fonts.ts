/**
 * Font loading. Next.js self-hosts these at build time (no requests to Google
 * from visitors' browsers). To change a font, swap the import and the call,
 * keeping the `variable` names so the rest of the site keeps working.
 */
import { Instrument_Sans, Newsreader } from "next/font/google";

export const headingFont = Newsreader({
  subsets: ["latin"],
  variable: "--font-heading",
  style: ["normal", "italic"],
  display: "swap",
});

export const bodyFont = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
