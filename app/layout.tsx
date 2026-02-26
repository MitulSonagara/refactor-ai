import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RefactorAI — AI-Powered Code Reviewer",
  description:
    "Instantly refactor, fix, document, and TypeScript-ify your code with AI. Production-grade code improvements in seconds.",
  keywords: ["code refactoring", "AI code review", "TypeScript converter", "bug fixer"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              classNames: {
                toast:
                  "bg-background border border-border text-foreground shadow-lg",
                title: "text-sm font-semibold",
                description: "text-xs text-muted-foreground",
                actionButton: "bg-primary text-primary-foreground",
                cancelButton: "bg-muted text-muted-foreground",
                error: "!bg-destructive/10 !border-destructive/20 !text-destructive",
                success: "!border-emerald-500/20",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}