import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Streaver Technical Challenge",
  description: "A Next.js and TypeScript project for the Streaver technical challenge.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
