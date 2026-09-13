import { WrittenPage } from "@/components/content/content-sections";
import { requirePageContent } from "@/lib/content/parse";
import { createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "sustainability");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/sustainability",
  keywords: [
    "sustainable premium packaging",
    "recyclable packaging",
    "kraft packaging",
  ],
});

export default function SustainabilityPage() {
  return <WrittenPage content={content} image="/images/zee/sustainable-kraft-box.jpg" />;
}
