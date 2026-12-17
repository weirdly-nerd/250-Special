import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jay Suryawanshi — Jack of All Trades | Weirdly Nerd",
  description:
    "Interactive scroll-driven 3D paper-cut portfolio of Jay Suryawanshi (Weirdly Nerd): software engineering, UI/UX, agentic AI, cybersecurity & hardware.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#090908] text-[#f4f2ec] antialiased selection:bg-white/20">
        {children}
      </body>
    </html>
  );
}
