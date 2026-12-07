import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Marketing Hub", template: "%s | Marketing Hub" },
  description: "Marketing performance, strategy, and activity reporting.",
};

const initializeTheme = `try { var theme = localStorage.getItem('marketing-hub-theme'); document.documentElement.dataset.theme = (theme === 'dark' || theme === 'light') ? theme : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeTheme }} /></head>
      <body><a className="skip-link" href="#main-content">Skip to content</a><AppShell>{children}</AppShell></body>
    </html>
  );
}
