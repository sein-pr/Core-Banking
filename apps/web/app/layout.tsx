import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "SM Banking",
  description: "AI-native core banking platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
