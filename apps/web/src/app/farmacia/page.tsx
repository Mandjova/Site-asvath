import { UnitPage } from "@/components/UnitPage";
import { pageMetadata } from "@/lib/metadata";
import { units } from "@/lib/units";

const unit = units.find((u) => u.id === "farmacia");

export const metadata = pageMetadata({
  title: "Farmácia",
  description: unit?.description ?? "Farmácia, ASVATH.",
  path: "/farmacia",
});

export default function Page() {
  return <UnitPage id="farmacia" />;
}
