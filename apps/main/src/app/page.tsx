import AboutSection from "@/components/about";
import ContactSection from "@/components/contact";
import HeroSection from "@/components/hero/hero-section";
import OrdersSection from "@/components/orders";
import PlaygroundSection from "@/components/playground";
import ServicesSection from "@/components/services";
import SiteFooter from "@/components/site-footer";
import WorksSection from "@/components/works";

export default function Home() {
  return (
    <>
      <main>
        <HeroSection />
        <ServicesSection />
        <OrdersSection />
        <WorksSection />
        <PlaygroundSection />
        <AboutSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
