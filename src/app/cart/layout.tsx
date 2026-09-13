import type { ReactNode } from "react";

import { createMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here. Cart contents
// differ per visitor and have nothing to rank for.
export const metadata = createMetadata({
  title: "Your Cart | ZEEPACK",
  description: "Review the custom packaging items in your ZEEPACK cart before checkout.",
  path: "/cart",
  noindex: true,
});

export default function CartLayout({ children }: { children: ReactNode }) {
  return children;
}
