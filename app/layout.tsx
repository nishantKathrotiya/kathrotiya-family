import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Prachi & Aryan · શુભ લગ્ન · 12 February 2027" };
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
