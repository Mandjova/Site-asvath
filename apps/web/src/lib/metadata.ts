import type { Metadata } from "next";

export function pageMetadata(opts: { title: string; description: string; path: string }): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: opts.path,
      siteName: "ASVATH",
      locale: "pt_PT",
      type: "website",
    },
  };
}
