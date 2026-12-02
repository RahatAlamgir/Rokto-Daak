import { StaticPage, staticPageMetadata } from "@/features/static/static-page";

export const generateMetadata = () => staticPageMetadata("eligibility");

export default function Page() {
  return <StaticPage pageKey="eligibility" />;
}
