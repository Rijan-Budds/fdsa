import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./CartContext";
import { SearchProvider } from "./SearchContext";
import { NotificationProvider } from "./NotificationContext";
import Header from "./components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Online Food Ordering",
  description: "Order delicious food online",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <CartProvider>
          <SearchProvider>
            <NotificationProvider>
              <Header />

              <main style={{ minHeight: "100vh", padding: "1rem" }}>
                {children}
              </main>

              <footer
                style={{
                  padding: "0.75rem",
                  textAlign: "center",
                  fontSize: "0.8rem",
                  color: "#4b5563",
                  borderTop: "1px solid rgba(0,0,0,0.08)",
                  backgroundColor: "white",
                }}
              >
                © {new Date().getFullYear()} Online Food Ordering
              </footer>
            </NotificationProvider>
          </SearchProvider>
        </CartProvider>
      </body>
    </html>
  );
}
