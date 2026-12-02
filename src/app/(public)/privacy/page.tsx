import { StaticPage, staticPageMetadata } from "@/features/static/static-page";

export const generateMetadata = () => staticPageMetadata("privacy");

export default function Page() {
  return <StaticPage pageKey="privacy" />;
}
