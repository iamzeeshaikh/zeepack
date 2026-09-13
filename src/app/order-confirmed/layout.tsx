import type { ReactNode } from "react";

import { createMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here.
export const metadata = createMetadata({
  title: "Order Confirmed | ZEEPACK",
  description: "Your ZEEPACK custom packaging order has been received.",
  path: "/order-confirmed",
  noindex: true,
});

export default function OrderConfirmedLayout({ children }: { children: ReactNode }) {
  return children;
}
