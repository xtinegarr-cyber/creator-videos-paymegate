import { Bricolage_Grotesque } from "next/font/google";
import { getAccess } from "@/lib/session";
import VipPopup from "@/components/VipPopup";
import SiteBackdrop from "@/components/SiteBackdrop";
import { VIP_PRICE_LABEL } from "@/lib/vip";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const brand = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata = {
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  title: SITE_NAME,
  description: "Watch videos and photos from free and VIP creators.",
  other: {
    "juicyads-site-verification": "59e90d4411836f0228003c896fab402",
  },
};

export const viewport = {
  themeColor: "#0d1328",
};

export default async function RootLayout({ children }) {
  const access = await getAccess();
  return (
    <html lang="en" className={brand.variable}>
      <body className="min-h-dvh">
        <SiteBackdrop />
        {children}
        {!access.isVip && <VipPopup priceLabel={VIP_PRICE_LABEL} />}
      </body>
    </html>
  );
}
