import { StaticPage, staticPageMetadata } from "@/features/static/static-page";

export const generateMetadata = () => staticPageMetadata("terms");

export default function Page() {
  return <StaticPage pageKey="terms" />;
}
