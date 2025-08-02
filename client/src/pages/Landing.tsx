import { useEffect } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import PromoVideo from "@/components/PromoVideo";
import PropertyListings from "@/components/PropertyListings";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";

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

  // SEO Data for Landing page
  const seoData = {
    title: "MVM Gayrimenkul Konya - Emlak, Satılık Ev, Daire İlanları",
    description: "Konya'nın güvenilir emlak danışmanı MVM Gayrimenkul. Satılık ev, daire, arsa ve ticari gayrimenkul ilanları. Meram, Selçuklu, Karatay bölgelerinde uzman emlak danışmanlığı.",
    canonical: `${window.location.origin}/`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": ["Organization", "RealEstateAgent"],
      "name": "MVM Gayrimenkul",
      "url": `${window.location.origin}`,
      "logo": `${window.location.origin}/favicon.ico`,
      "description": "Konya'da güvenilir emlak danışmanlığı hizmeti veren gayrimenkul ofisi",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Konya",
        "addressRegion": "Konya",
        "addressCountry": "TR"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+904448663",
        "email": "info@mvmgayrimenkul.com",
        "contactType": "customer service",
        "availableLanguage": "tr"
      },
      "areaServed": "Konya",
      "knowsAbout": ["Emlak", "Gayrimenkul", "Satılık Ev", "Kiralık Daire", "Arsa", "Ticari Gayrimenkul"],
      "sameAs": [
        "https://www.facebook.com/mvmgayrimenkul",
        "https://www.instagram.com/mvmgayrimenkul"
      ]
    }
  };

  return (
    <div className="text-white overflow-x-hidden">
      <SEOHead
        title={seoData.title}
        description={seoData.description}
        canonical={seoData.canonical}
        structuredData={seoData.structuredData}
      />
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
