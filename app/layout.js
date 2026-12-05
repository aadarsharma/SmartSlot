import { Inter } from 'next/font/google';
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CommandMenu from "@/components/CommandMenu";

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

// Runs before the page paints, so there is no flash of the wrong theme.
const themeScript = `try{var t=localStorage.getItem('smartslot:theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

const description = "Book a parcel, choose when it should arrive, and change the delivery slot if your plans change.";

export const metadata = {
  metadataBase: new URL("https://smartslot-dun.vercel.app"),
  title: "SmartSlot - Choose your delivery time",
  description,
  openGraph: {
    title: "SmartSlot",
    description,
    url: "/",
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "SmartSlot logo" }],
    siteName: "SmartSlot",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "SmartSlot", description, images: ["/logo.png"] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CommandMenu />
      </body>
    </html>
  );
}
