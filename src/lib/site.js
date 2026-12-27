// Set NEXT_PUBLIC_SITE_URL to your domain. On Vercel the production domain is
// picked up automatically when it isn't set.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/$/, "");
