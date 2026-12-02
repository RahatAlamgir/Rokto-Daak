import { StaticPage, staticPageMetadata } from "@/features/static/static-page";

export const generateMetadata = () => staticPageMetadata("howItWorks");

export default function Page() {
  return <StaticPage pageKey="howItWorks" />;
}
