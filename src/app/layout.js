import { Geist, Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "./Components/Single/Navbar";
import Footer from "./Components/Footer";
import Provider from "./Components/Provider";
import Breadcrumb from "./Components/Reusable/BreadCrumbs";
import PhoneBottomNavbar from "./Components/Single/PhoneBottomNavbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

// ---------------------------------------------------------
// SEO METADATA (only this section was updated)
// ---------------------------------------------------------
export const metadata = {
  // 1. Base URL: replace with your real domain
  metadataBase: new URL("https://www.yourdomain.com"),

  // 2. Title: "default" is used on the home page,
  title: {
    default: "VL Nexis | Investments & Financial Services",
    template: "%s | VL Nexis",
  },

  // 3. Description: keep it between 120 and 160 characters
  description:
    "VL Nexis offers trusted financial services including loans, investment planning, insurance and wealth management. Get expert guidance and apply online.",

  // 4. Keywords: optional and minor for SEO, so keep the list short
  keywords: [
    "financial services",
    "investment planning",
    "wealth management",
  ],

  applicationName: "VL Nexis",
  authors: [{ name: "VL Nexis" }],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "VL Nexis | Investments & Financial Services",
    description:
      "Trusted financial services: investment planning, insurance and wealth management.",
    url: "https://www.yourdomain.com",
    siteName: "VL Nexis",
    images: [
      {
        url: "/og-image.png", // put a 1200x630 image in the /public folder
        width: 1200,
        height: 630,
        alt: "VL Nexis financial services",
      },
    ],
    locale: "en_IN",
    type: "website",
  },

  // 8. Twitter/X preview card
  twitter: {
    card: "summary_large_image",
    title: "VL Nexis | Loans, Investments & Financial Services",
    description:
      "Trusted financial services: loans, investment planning, insurance and wealth management.",
    images: ["/og-image.png"],
  },

  // 9. Search engine instructions
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${outfit.variable} h-full antialiased`}
    >
      <body  className={`${outfit.className} min-h-full flex flex-col`}>
        <div id="page-content">
        <Provider>
        <Navbar/>
        <Breadcrumb/>
        {children}
        <PhoneBottomNavbar/>
        <Footer/>
        </Provider>
</div>
      </body>
    </html>
  );
}