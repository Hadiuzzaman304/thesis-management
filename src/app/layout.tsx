import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DIU Thesis Management",
  description: "Daffodil International University Final Year Project Portal",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: "'Outfit', sans-serif" }}>{children}</body>
    </html>
  );
}