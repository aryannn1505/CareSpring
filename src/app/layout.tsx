import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "CareSpring HMS", template: "%s · CareSpring HMS" },
  description: "A demo hospital management system for patients, doctors and appointments. Fictional data only.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body className="font-sans antialiased">
        {children}
        {/* Toast notifications appear here */}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
