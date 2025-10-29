import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Summer Icecream WebApp",
  description: "A delightful posts app with a cool, glassy UI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-dvh`}
      >
        <div className="pointer-events-none fixed inset-0" aria-hidden>
          {/* subtle vignette */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(1000px 400px at 80% -10%, rgba(37,99,235,0.25), transparent 60%)' }} />
        </div>
        {children}
      </body>
    </html>
  );
}
