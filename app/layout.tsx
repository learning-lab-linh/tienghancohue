import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { FirebaseAnalytics } from "@/components/firebase-analytics";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import { PwaRegister } from "@/components/pwa-register";
import { ShadowingIntroPrompt } from "@/components/shadowing-intro-prompt";
import { WelcomeTour } from "@/components/welcome-tour";
import { DelayedLoginPrompt } from "@/components/delayed-login-prompt";
import { SupportCenter } from "@/components/support-center";
import {
  defaultDescription,
  defaultKeywords,
  defaultTitle,
  ogImage,
  siteName,
  siteUrl,
  websiteJsonLd,
} from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s · TOPIK",
  },
  description: defaultDescription,
  applicationName: siteName,
  authors: [{ name: "Khánh Linh", url: "https://khanh-linh.vercel.app/" }],
  creator: "Khánh Linh",
  keywords: defaultKeywords,
  category: "education",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/brand/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    alternateLocale: ["ko_KR"],
    url: siteUrl,
    siteName,
    title: defaultTitle,
    description: defaultDescription,
    images: [{ url: ogImage.url, width: ogImage.width, height: ogImage.height, alt: ogImage.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: [ogImage.url],
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
        />
        <a className="skip-link" href="#main-content">
          Bỏ qua điều hướng
        </a>
        <DelayedLoginPrompt>
          <div id="main-content" tabIndex={-1}>
            {children}
          </div>
        </DelayedLoginPrompt>
        <PwaRegister />
        <ShadowingIntroPrompt />
        <PwaInstallPrompt />
        <WelcomeTour />
        <SupportCenter />
        <FirebaseAnalytics />
        <Analytics />
      </body>
    </html>
  );
}
