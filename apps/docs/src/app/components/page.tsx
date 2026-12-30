import { pageMetadata } from "@/lib/page-metadata";
import { PrimitivesGallery } from "@/components/primitives-gallery";
import { SiteFooter } from "@/components/site-footer";

export const metadata = pageMetadata({
  path: "/components",
  title: "React Component Library",
  description:
    "Every StacklyUI primitive — buttons, inputs, overlays and more — shown live. Built on Radix, dressed in a warm design with micro-motion.",
});

export default function ComponentsPage() {
  return (
    <main className="pt-[4.5rem]">
      <PrimitivesGallery />
      <SiteFooter />
    </main>
  );
}
