import VipView from "@/components/VipView";
import { getViewer } from "@/lib/session";
import { SITE_NAME } from "@/lib/site";
import { paymegateConfigured } from "@/lib/paymegate";
import { VIP_PRICE_LABEL } from "@/lib/vip";

export const dynamic = "force-dynamic";
export const metadata = { title: `Get VIP – ${SITE_NAME}` };

export default async function VipPage({ searchParams }) {
  const { error, detail } = await searchParams;
  const viewer = await getViewer();
  const errText = typeof error === "string" ? error : null;
  const detailText = typeof detail === "string" ? detail : null;
  return (
    <VipView
      viewer={viewer}
      priceLabel={VIP_PRICE_LABEL}
      configured={paymegateConfigured()}
      error={errText}
      detail={detailText}
    />
  );
}
