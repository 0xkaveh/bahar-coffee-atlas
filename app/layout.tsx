import type { Metadata, Viewport } from "next";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/500.css";
import "@fontsource/vazirmatn/600.css";
import "@fontsource/vazirmatn/700.css";
import "./globals.css";
import PwaRegister from "./pwa-register";

export const metadata: Metadata = {
  title: "اطلس قهوه بحار — قهوه را بهتر بشناس",
  description: "اطلس فارسی یادگیری، انتخاب و دم‌آوری قهوه از بحار",
  manifest: "/manifest.webmanifest",
  applicationName: "اطلس قهوه بحار",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "اطلس بحار" },
};

export const viewport: Viewport = {
  themeColor: "#f5efe4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
