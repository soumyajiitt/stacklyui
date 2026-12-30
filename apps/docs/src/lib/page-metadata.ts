import type { Metadata } from "next";

export const SITE_URL = "https://www.stacklyui.in";
export const SITE_NAME = "StacklyUI";

/** Each indexable page needs its own canonical and social preview URL. */
export function pageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  const url = new URL(path, SITE_URL).href;
  const socialTitle = `${title} · ${SITE_NAME}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description,
    },
  };
}
