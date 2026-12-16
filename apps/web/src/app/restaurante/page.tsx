import { UnitPage } from "@/components/UnitPage";
import { pageMetadata } from "@/lib/metadata";
import { units } from "@/lib/units";

const unit = units.find((u) => u.id === "restaurante");

export const metadata = pageMetadata({
  title: "Restaurante",
  description: unit?.description ?? "Restaurante, ASVATH.",
  path: "/restaurante",
});

export default function Page() {
  return <UnitPage id="restaurante" />;
}
