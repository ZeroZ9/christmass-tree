import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "hí hí hí giáng sinh vui vẻ bảo bối à ^^",
  description: "đèo mẹ phải làm code",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
