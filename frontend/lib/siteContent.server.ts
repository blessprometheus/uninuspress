import "server-only";
import { cache } from "react";
import { mergeContent, type SiteContent } from "./siteContent";

/** Dari container frontend, backend dijangkau langsung (bukan lewat nginx). */
const INTERNAL_API = process.env.INTERNAL_API_URL ?? "http://backend:9000/api";

/** Ambil konten dari API (revalidasi 60 dtk); bila gagal pakai teks bawaan. */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const res = await fetch(`${INTERNAL_API}/content`, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return mergeContent(null);
    const json = (await res.json()) as { data?: Record<string, unknown> };
    return mergeContent(json.data);
  } catch {
    return mergeContent(null);
  }
});
