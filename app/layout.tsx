import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "hí hí hí giáng sinh vui vẻ bảo bối à ^^",
  description: "Khung cảnh Giáng Sinh 3D nhỏ xinh với tàu hỏa đồ chơi, ông già Noel và tuyết rơi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
