import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chinese PDF Reading Assistant",
  description: "Read Chinese PDFs with sentence analysis, translation, pinyin, and vocabulary support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
