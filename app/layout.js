import { Poppins } from 'next/font/google';
import "./globals.css";
import Header from "@/components/Header";

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins'
});

const description = "SmartSlot is an AI-driven delivery slot management system.";

export const metadata = {
  metadataBase: new URL("https://smartslot.vercel.app"),
  title: "SmartSlot - AI-Based Delivery Slot Management System",
  description: "SmartSlot is an innovative AI-driven system designed for efficient delivery slot management, optimizing delivery operations and enhancing customer satisfaction.",
  keywords: "AI, Delivery Management, Slot Management, Logistics, SmartSlot",
  icons: { icon: "/logo.ico" },
  openGraph: {
    title: "SmartSlot",
    description: "Efficient AI-Based Delivery Slot Management System",
    url: "/",
    images: [{ url: "/logo.png", width: 800, height: 600, alt: "SmartSlot Preview Image" }],
    siteName: "SmartSlot",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@codewithdinesh",
    title: "SmartSlot - AI Delivery Management",
    description,
    images: ["/logo.png"],
  },
};

export const viewport = {
  initialScale: 1.0,
  width: "device-width",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`}>
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
