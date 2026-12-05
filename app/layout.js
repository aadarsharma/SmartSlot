import { Poppins } from 'next/font/google';
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins'
});

const description = "Book a parcel, choose when it should arrive, and change the delivery slot if your plans change.";

export const metadata = {
  metadataBase: new URL("https://smartslot-dun.vercel.app"),
  title: "SmartSlot - Choose your delivery time",
  description,
  openGraph: {
    title: "SmartSlot",
    description,
    url: "/",
    images: [{ url: "/logo.png", width: 957, height: 602, alt: "SmartSlot logo" }],
    siteName: "SmartSlot",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "SmartSlot", description, images: ["/logo.png"] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
