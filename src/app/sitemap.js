import { siteUrl } from "@/lib/site";

// /tin and /game are alternate views that canonicalise to "/", so only the
// canonical URL is listed.
export default function sitemap() {
  return [{ url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
