import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Folio — Posts",
  description: "Browse the collection or find posts by your favorite author.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f7f2] text-[#17332c]">
        <header className="border-b border-stone-200 bg-white">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-10">
            <Link href="/" className="flex items-center gap-2 font-serif text-3xl font-bold tracking-tight">
              <svg aria-hidden="true" viewBox="0 0 36 36" className="size-9 fill-current">
                <path d="M2 5q10 0 14 6v21Q11 26 2 26zM34 12q-10 0-15 6v14q6-6 15-6z"/>
                <circle cx="24" cy="7" r="6" fill="#e46839"/>
              </svg>
              Folio
            </Link>
            <Link className="text-sm font-semibold underline decoration-[#e46839] decoration-2 underline-offset-8" href="/posts">
              Posts
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
