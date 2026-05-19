import "./globals.css";
import { Figtree } from "next/font/google";
import AuthGate from "@/components/AuthGate";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree"
});

export const metadata = { title: "Glow Lab — Admin", robots: "noindex" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>
        <AuthGate>{children}</AuthGate>
      </body>
    </html>
  );
}
