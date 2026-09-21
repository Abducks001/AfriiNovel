export const siteName = "AfriiNovel";
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://afriinovel.com";
export const siteDescription = "Discover serialized novels, follow publishers, and read original stories on AfriiNovel.";

export function absoluteUrl(path = "/") {
  return new URL(path, siteUrl).toString();
}