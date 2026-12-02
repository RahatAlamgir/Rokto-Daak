import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { TopNav } from "@/components/layout/top-nav";

/** App shell for logged-in pages. The proxy already blocks logged-out visitors. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopNav />
      <main id="main" className="mx-auto min-h-dvh w-full max-w-[1200px] flex-1 px-4 py-8 md:px-6 md:py-12">{children}</main>
      <Footer />
      <BottomNav />
    </>
  );
}
