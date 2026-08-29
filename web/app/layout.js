import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "DisasterRoute Navigator — Karnataka Western Ghats",
  description:
    "Smart multi-disaster safe route navigation system for Karnataka Western Ghats. Uses ML-powered risk scoring with A* routing to find the safest paths through flood, landslide, fire, and earthquake zones.",
  keywords: "disaster navigation, safe routes, Karnataka, Western Ghats, flood, landslide, earthquake, fire, route planner",
  openGraph: {
    title: "DisasterRoute Navigator",
    description: "Navigate safely through Karnataka Western Ghats disaster zones",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
