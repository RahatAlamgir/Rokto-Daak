import type { MetadataRoute } from "next";

/** Lets a phone show the site with a proper name and color when someone adds it to the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "রক্ত ডাক · Rokto Daak",
    short_name: "রক্ত ডাক",
    description: "Free blood donation network for Bangladesh",
    lang: "bn",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#c8102e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
