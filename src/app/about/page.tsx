import { WrittenPage } from "@/components/content/content-sections";
import { requirePageContent } from "@/lib/content/parse";
import { createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "about");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/about",
  keywords: [
    "about zeepack",
    "premium packaging company",
    "custom packaging team",
    "luxury packaging supplier",
  ],
});

export default function AboutPage() {
  return <WrittenPage content={content} image="/images/zee/rigid-lid-box.jpg" />;
}
