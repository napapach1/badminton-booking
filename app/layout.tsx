import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import "./globals.css";

const font = Noto_Sans_Thai({ subsets: ["thai", "latin"] });

export const metadata: Metadata = {
  title: "จองสนามแบดมินตัน",
  description: "ดูตารางว่างและจองคอร์ตแบดมินตันออนไลน์",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();

  return (
    <html lang="th">
      <body className={font.className}>
        <header className="border-b border-zinc-100">
          <nav className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-5">
            <Link href="/" className="font-semibold tracking-tight">SmashCourt</Link>
            <div className="flex gap-6 text-sm text-zinc-500">
              <Link href="/schedule" className="hover:text-zinc-900">ตารางสนาม</Link>
                            {user?.role === "ADMIN" && (
                <Link href="/admin" className="hover:text-zinc-900">แอดมิน</Link>
              )}
              <Link href={user ? "/account" : "/login"} className="hover:text-zinc-900">
                {user ? "การจองของฉัน" : "ล็อกอิน"}
              </Link>
            </div>
          </nav>
        </header>
        {children}
        <footer className="border-t border-zinc-100 py-8 text-center text-sm text-zinc-400">
          SmashCourt · เปิดทุกวัน 09:00–22:00 น.
        </footer>
      </body>
    </html>
  );
}