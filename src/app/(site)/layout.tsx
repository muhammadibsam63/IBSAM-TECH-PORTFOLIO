import Navbar from "@/components/site/Navbar";
import SmoothScroll from "@/components/site/SmoothScroll";
import Preloader from "@/components/site/Preloader";
import SiteMotion from "@/components/site/SiteMotion";
import CustomCursor from "@/components/ui/CustomCursor";
import Footer from "@/components/site/Footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="top">
      <Preloader />
      <SiteMotion />
      <SmoothScroll />
      <Navbar />
      <CustomCursor />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
