import { UnitPage } from "@/components/UnitPage";
import { pageMetadata } from "@/lib/metadata";
import { units } from "@/lib/units";

const unit = units.find((u) => u.id === "higienizacao");

export const metadata = pageMetadata({
  title: "Higienização Profissional",
  description: unit?.description ?? "Higienização Profissional, ASVATH.",
  path: "/higienizacao",
});

export default function Page() {
  return <UnitPage id="higienizacao" />;
}
