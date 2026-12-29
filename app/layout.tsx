import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sharda Chandra Kiran — Developer Portfolio",
  description: "Computer science student exploring software engineering, backend development, and AI/ML.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
