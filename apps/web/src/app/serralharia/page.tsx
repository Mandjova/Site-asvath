import { UnitPage } from "@/components/UnitPage";
import { pageMetadata } from "@/lib/metadata";
import { units } from "@/lib/units";

const unit = units.find((u) => u.id === "serralharia");

export const metadata = pageMetadata({
  title: "Serralharia",
  description: unit?.description ?? "Serralharia, ASVATH.",
  path: "/serralharia",
});

export default function Page() {
  return <UnitPage id="serralharia" />;
}
