import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "flowqr.app";
  const protocol = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const image = `${protocol}://${host}/og.png`;
  return {
    title: "AIMS RIC QR",
    description: "The dynamic QR code platform for AIMS Research & Innovation.",
    icons: { icon: "/favicon.svg" },
    openGraph: { title: "AIMS RIC QR", description: "Create once. Update anytime. Never reprint.", images: [image] },
    twitter: { card: "summary_large_image", title: "AIMS RIC QR", description: "Dynamic QR codes for AIMS Research & Innovation.", images: [image] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
