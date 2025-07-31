import { useEffect } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import PromoVideo from "@/components/PromoVideo";
import PropertyListings from "@/components/PropertyListings";
import Footer from "@/components/Footer";

export default function Landing() {
  const [, setLocation] = useLocation();

  // Gizli admin paneli erişimi: Ctrl+Shift+A
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'A') {
        event.preventDefault();
        setLocation('/admin');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setLocation]);

  return (
    <div className="text-white overflow-x-hidden">
      <Header />
      <main className="main-content">
        <HeroSection />
        <PromoVideo />
        <PropertyListings />
        <Footer />
      </main>
    </div>
  );
}
