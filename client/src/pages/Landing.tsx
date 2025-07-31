import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import CompanyMessage from "@/components/CompanyMessage";
import PromoVideo from "@/components/PromoVideo";
import PropertyListings from "@/components/PropertyListings";
import Footer from "@/components/Footer";

export default function Landing() {
  return (
    <div className="bg-black text-white overflow-x-hidden">
      <Header />
      <main className="main-content">
        <HeroSection />
        <CompanyMessage />
        <PromoVideo />
        <PropertyListings />
        <Footer />
      </main>
    </div>
  );
}
