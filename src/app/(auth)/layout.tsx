import { Footer } from "@/components/layout/footer";
import { TopNav } from "@/components/layout/top-nav";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopNav />
      <main id="main" className="flex-1 px-4 py-8 md:py-14">{children}</main>
      <Footer />
    </>
  );
}
