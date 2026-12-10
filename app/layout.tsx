import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "Vrutika & Meet · શુભ લગ્ન · 23 January 2027";
const description = "Tap to open your invitation";
// Full site address (e.g. https://kathrotiya-family.vercel.app), needed for the WhatsApp preview image.
// On Vercel it can stay unset: Next.js falls back to the production URL.
const site = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(site && { metadataBase: new URL(site) }),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "gu_IN" },
  twitter: { card: "summary_large_image", title, description },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="vuDVhG_variable _83QnJG_variable XLIL2q_variable CbEBkq_variable">
      <body>
        {children}
        <div className="paper-grain" aria-hidden="true" />
      </body>
    </html>
  );
}
