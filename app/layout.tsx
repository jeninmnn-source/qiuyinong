import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "./specimen.css";
import "./comparison.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const protocol = h.get("x-forwarded-proto") || "https";
  const base = new URL(`${protocol}://${host}`);
  const title = "秋天出海 · VCC 卡片知识库 · 版本号 33";
  const description = "秋天出海（qiutianchuhai）VCC 卡片资料与合法使用场景分类知识库";

  return {
    metadataBase: base,
    title,
    description,
    openGraph: { title, description, images: [new URL("/og.png", base).toString()] },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [new URL("/og.png", base).toString()],
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
