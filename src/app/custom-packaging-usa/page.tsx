import { RelatedChips, WrittenPage } from "@/components/content/content-sections";
import { allLocations } from "@/data/locations";
import { requirePageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, buildServiceSchema, createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "custom-packaging-usa");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/custom-packaging-usa",
  keywords: [
    "custom packaging USA",
    "custom boxes USA",
    "premium packaging United States",
    "nationwide custom packaging",
    "custom packaging company USA",
  ],
  image: "/images/zee/rigid-lid-box.jpg",
  imageAlt: "Custom packaging USA by ZEEPACK",
});

const stateLocations = allLocations.filter((location) => location.type === "state");

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Custom Packaging USA", path: "/custom-packaging-usa" },
]);
const serviceSchema = buildServiceSchema({
  name: "Custom Packaging USA",
  description: content.meta.description,
  path: "/custom-packaging-usa",
});

export default function CustomPackagingUSAPage() {
  return (
    <>
      <WrittenPage content={content} image="/images/zee/rigid-lid-box.jpg">
        <RelatedChips
          title={content.meta.relatedTitle || "Pick your state for local packaging notes"}
          items={stateLocations.map((state) => ({ name: state.name, href: `/${state.slug}` }))}
        />
      </WrittenPage>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
