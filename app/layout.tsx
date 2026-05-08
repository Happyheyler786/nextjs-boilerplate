import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CrashGame - Multiplier Gaming",
  description: "Experience the thrill of crash gaming with real-time multipliers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
