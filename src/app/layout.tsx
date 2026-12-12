import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maruti Niwas · Society Accounts",
  description: "Maintenance collection, income and expenses for Maruti Niwas society",
  icons: {
    icon: [
      { url: "/mnh.png" },
      { url: "/mng.png", type: "image/png" },
    ],
    apple: "/mng.png",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Runs before paint so the saved theme applies without a flash.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen" suppressHydrationWarning>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
