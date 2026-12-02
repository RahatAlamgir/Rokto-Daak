import { StaticPage, staticPageMetadata } from "@/features/static/static-page";

export const generateMetadata = () => staticPageMetadata("about");

export default function Page() {
  return <StaticPage pageKey="about" />;
}
