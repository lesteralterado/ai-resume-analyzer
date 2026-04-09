import type { Metadata } from "next";
import { Geist, Inter } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Resume Analyzer | Optimize Your Resume for ATS",
  description:
    "Transform your resume with AI-powered analysis. Get instant feedback on ATS compatibility, skills assessment, and personalized improvement suggestions.",
  keywords: [
    "resume analyzer",
    "AI resume",
    "ATS checker",
    "resume optimization",
    "job application",
    "career tools",
  ],
  authors: [{ name: "AI Resume Analyzer" }],
  openGraph: {
    title: "AI Resume Analyzer | Optimize Your Resume for ATS",
    description:
      "Transform your resume with AI-powered analysis. Get instant feedback on ATS compatibility and personalized improvement suggestions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${inter.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
