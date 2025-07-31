import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import CompanyMessage from "@/components/CompanyMessage";
import PropertyListings from "@/components/PropertyListings";
import Footer from "@/components/Footer";
import AdminPanel from "@/components/AdminPanel";
import { useState, useEffect } from "react";

export default function Home() {
  const { user } = useAuth();
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A' && user?.isAdmin) {
        e.preventDefault();
        setShowAdminPanel(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [user]);

  return (
    <div className="bg-black text-white overflow-x-hidden">
      <Header />
      <main className="main-content">
        <HeroSection />
        <CompanyMessage />
        <PropertyListings />
        <Footer />
      </main>
      
      {showAdminPanel && user?.isAdmin && (
        <AdminPanel onClose={() => setShowAdminPanel(false)} />
      )}
    </div>
  );
}
