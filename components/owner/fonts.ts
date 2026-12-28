import { Montserrat, Open_Sans } from "next/font/google";

// The owner pages' fonts, per the client's spec. next/font serves them from
// this site rather than Google's servers, which the client's README asks
// for (GDPR).
export const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});
