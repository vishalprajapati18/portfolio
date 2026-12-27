import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import ViewSwitcher from "@/components/shared/view-switcher";
import { siteUrl } from "@/lib/site";
import { profile } from "@/data/profile";

const title = "Vishal Prajapati | Backend Engineer, Node.js and Payments";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: profile.description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  // Every view shows the same person and work, so they share one canonical URL.
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    firstName: "Vishal",
    lastName: "Prajapati",
    url: "/",
    siteName: profile.name,
    title,
    description: profile.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description: profile.description },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ViewSwitcher />
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
