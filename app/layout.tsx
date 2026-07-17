import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "flowqr.app";
  const protocol = h.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const image = `${protocol}://${host}/og.png`;
  return {
    title: "FlowQR — Dynamic QR Studio",
    description: "Create editable QR codes for links, contacts, Wi-Fi, events, email, SMS, and more.",
    icons: { icon: "/favicon.svg" },
    openGraph: { title: "Create once. Update anytime.", description: "Dynamic QR codes that never need reprinting.", images: [image] },
    twitter: { card: "summary_large_image", title: "FlowQR", description: "Create once. Update anytime.", images: [image] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
