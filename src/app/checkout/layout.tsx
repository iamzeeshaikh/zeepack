import type { ReactNode } from "react";

import { createMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here.
export const metadata = createMetadata({
  title: "Checkout | ZEEPACK",
  description: "Enter shipping details and place your ZEEPACK custom packaging order.",
  path: "/checkout",
  noindex: true,
});

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children;
}
