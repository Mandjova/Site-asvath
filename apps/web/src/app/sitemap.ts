import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const paths = ["/", "/sobre", "/areas", "/grafica", "/vinil", "/farmacia", "/serralharia", "/rolote", "/higienizacao", "/portfolio", "/contactos"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({ url: `${siteUrl}${p === "/" ? "" : p}` }));
}
