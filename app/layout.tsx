import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";

// The app is personalized on every request (session-aware header), so all
// pages render dynamically. This also keeps `next build` from executing
// database queries when no database is configured (e.g. CI or Vercel builds).
export const dynamic = "force-dynamic";

const poppins = Poppins({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--nf-poppins",
  display: "swap",
});

const satoshi = localFont({
  src: [
    { path: "./fonts/satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/satoshi-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--nf-satoshi",
  display: "swap",
});

const clashDisplay = localFont({
  src: [{ path: "./fonts/clash-display-700.woff2", weight: "700", style: "normal" }],
  variable: "--nf-clash",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "ByteSpace — Get Access to Hundreds Courses Available",
    template: "%s",
  },
  description:
    "Unlock your creativity, gain valuable knowledge, and grow your business with our wide range of courses.",
  openGraph: {
    title: "ByteSpace — Online Course Platform",
    description:
      "Learn new skills from real creators and track your progress. Built for learners and creators.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${satoshi.variable} ${clashDisplay.variable} h-full font-sans antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-sg-950 font-satoshi overflow-x-hidden">
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
