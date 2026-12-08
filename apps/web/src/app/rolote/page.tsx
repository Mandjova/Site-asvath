import { UnitPage } from "@/components/UnitPage";
import { pageMetadata } from "@/lib/metadata";
import { units } from "@/lib/units";

const unit = units.find((u) => u.id === "rolote");

export const metadata = pageMetadata({
  title: "Rolote",
  description: unit?.description ?? "Rolote, ASVATH.",
  path: "/rolote",
});

export default function Page() {
  return <UnitPage id="rolote" />;
}
