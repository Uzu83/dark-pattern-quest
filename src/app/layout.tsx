import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { messages } from "@/i18n";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  // OGP の画像などの URL の基準。本番の URL は NEXT_PUBLIC_APP_URL で差し替えられる
  metadataBase: new URL(SITE_URL),
  title: { default: messages.app.title, template: `%s | ${messages.app.title}` },
  description: messages.app.description,
  openGraph: {
    type: "website",
    siteName: messages.app.title,
    title: messages.app.title,
    description: messages.app.description,
    locale: "ja_JP",
  },
  twitter: { card: "summary_large_image", title: messages.app.title, description: messages.app.description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="absolute left-2 top-2 z-50 -translate-y-20 rounded bg-white px-3 py-2 text-sm font-bold text-stone-900 shadow focus:translate-y-0"
        >
          {messages.app.skipToMain}
        </a>
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-3xl items-baseline gap-3 px-4 py-3">
            <Link href="/" className="text-lg font-bold text-stone-900">
              {messages.app.title}
            </Link>
            <span className="text-xs text-stone-600" lang="en">
              {messages.app.titleEn}
            </span>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
          {children}
        </main>
        <footer className="border-t border-stone-200 px-4 py-4 text-center text-xs text-stone-600">
          {messages.app.footer}
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
