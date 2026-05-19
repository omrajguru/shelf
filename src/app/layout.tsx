import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Shelf — your second brain",
    template: "%s | Shelf",
  },
  description:
    "An open-source second brain. Dump anything. AI answers grounded in your own thinking.",
  authors: [{ name: "Om Rajguru" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Shelf — your second brain",
    description:
      "An open-source second brain. Dump anything. AI answers grounded in your own thinking.",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-background text-foreground flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1 pt-20">{children}</main>
      </body>
    </html>
  );
}
