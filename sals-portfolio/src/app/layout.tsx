// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Optimize Google Fonts for production performance
const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

// Production-ready SEO Metadata Engine
export const metadata: Metadata = {
    metadataBase: new URL('https://sals-portfolio.vercel.app'),
    title: 'Sal | Motion Designer & Video Editor',
    description: 'I create premium video edits and motion graphics, high-end gaming content, cinematic effects, and custom visual assets that stand out.',
    openGraph: {
        title: 'Sal Motion Designer & Video Editor',
        description: 'Premium video editing and smooth motion graphics built to elevate your content.',
        images: ['/assets/Sal.png'],
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Sal | Motion Designer & Video Editor',
        description: 'Premium video editing and smooth motion graphics built to elevate your content.',
        images: ['/assets/Sal.png'],
    },
};

// Global Layout wrapper
export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <body className="min-h-full flex flex-col bg-black text-white selection:bg-zinc-800 selection:text-white">
        {children}
        </body>
        </html>
    );
}