import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Instagram, Linkedin, Youtube, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import mvmLogo from "@assets/mvmlogosiyah_1753957388539.png";

export default function Header() {
  const { isAuthenticated, user } = useAuth();
  const [location, setLocation] = useLocation();

  const scrollToContact = () => {
    const contactSection = document.getElementById('contact-section');
    if (contactSection) {
      contactSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    } else {
      // Eğer mevcut sayfada contact bölümü yoksa, contact sayfasına git
      setLocation('/iletisim');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black header-height w-full">
      {/* Top header bar */}
      <div className="bg-black border-b border-gray-800 black-header">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 h-full flex items-center justify-between">
          {/* Contact info */}
          <div className="flex items-center space-x-2 sm:space-x-6">
            <div className="flex items-center space-x-1 sm:space-x-3">
              <span className="text-xs sm:text-sm"> ☎ 444 68 63</span>
              <span className="text-gray-400 hidden sm:inline">|</span>
              <span className="text-xs sm:text-sm hidden sm:inline">🌐 mvmgayrimenkul.com</span>
            </div>
          </div>
          
          {/* Social media icons only */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <a href="https://instagram.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <Instagram size={16} className="sm:w-[18px] sm:h-[18px]" />
            </a>
            <a href="https://linkedin.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <Linkedin size={16} className="sm:w-[18px] sm:h-[18px]" />
            </a>
            <a href="https://youtube.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <Youtube size={16} className="sm:w-[18px] sm:h-[18px]" />
            </a>
          </div>
        </div>
      </div>
      
      {/* Navigation bar */}
      <nav className="mvm-yellow yellow-header">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 h-full">
          <div className="flex items-center justify-between h-full w-full">
            <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
              <a href="/">
                <img src={mvmLogo} alt="MVM Logo" className="h-8 sm:h-10 ml-2 sm:ml-8 cursor-pointer hover:opacity-80 transition-opacity" />
              </a>
              
              {/* İlanlara Dön Butonu - Sadece property detail sayfasında görünür */}
              {location?.startsWith('/property/') && (
                <div className="ml-4">
                  <button
                    onClick={() => setLocation('/properties')}
                    className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-3 py-1.5 text-black hover:text-gray-700 transition-colors text-xs sm:text-sm font-medium border border-black border-opacity-20 rounded-md hover:bg-black hover:bg-opacity-5"
                  >
                    <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">İlanlara Dön</span>
                    <span className="sm:hidden">İlanlar</span>
                  </button>
                </div>
              )}
            </div>
            
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              <a href="/" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">ANA SAYFA</a>
              
              {/* KURUMSAL Dropdown */}
              <div className="relative group">
                <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors flex items-center">
                  KURUMSAL
                  <svg className="w-4 h-4 ml-1 transform group-hover:rotate-180 transition-transform duration-200" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </a>
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-2">
                    <a href="/hakkimizda" className="block px-4 py-2 text-xs text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Hakkımızda</a>
                    <a href="/vizyonumuz" className="block px-4 py-2 text-xs text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Vizyonumuz</a>
                    <a href="/misyonumuz" className="block px-4 py-2 text-xs text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Misyonumuz</a>
                    <a href="#" className="block px-4 py-2 text-xs text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Referanslarımız</a>
                  </div>
                </div>
              </div>

              <a href="/properties" className="text-black font-bold text-sm hover:text-gray-700 transition-colors bg-black bg-opacity-10 px-3 py-1 rounded">İLANLAR</a>
              <a href="/analiz" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">ANALİZ</a>
              <a href="/hizmetlerimiz" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">HİZMETLERİMİZ</a>
              <a href="/medya" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">MEDYA</a>
              <a href="/ekibimiz" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">EKİBİMİZ</a>
              <button 
                onClick={scrollToContact}
                className="text-black font-semibold text-sm hover:text-gray-700 transition-colors cursor-pointer"
              >
                İLETİŞİM
              </button>
            </div>

            {/* Mobile Menu - Compact links */}
            <div className="flex lg:hidden items-center space-x-1 flex-wrap">
              <a href="/properties" className="text-black font-bold text-xs px-2 py-1 hover:text-gray-700 transition-colors bg-black bg-opacity-10 rounded">İLAN</a>
              <a href="/analiz" className="text-black font-semibold text-xs px-1 py-1 hover:text-gray-700 transition-colors">ANALİZ</a>
              <a href="/ekibimiz" className="text-black font-semibold text-xs px-1 py-1 hover:text-gray-700 transition-colors">EKİP</a>
              <button 
                onClick={scrollToContact}
                className="text-black font-semibold text-xs px-1 py-1 hover:text-gray-700 transition-colors cursor-pointer"
              >
                İLETİŞİM
              </button>
            </div>

            <div className="flex items-center">
              <button
                className="bg-gradient-to-r from-black to-gray-900 text-white hover:from-gray-900 hover:to-black font-semibold text-xs sm:text-sm px-3 sm:px-6 py-2 sm:py-2.5 mr-2 sm:mr-8 rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5 border border-gray-700 hover:border-mvm-yellow group relative overflow-hidden"
                onClick={() => {
                  setLocation('/iletisim');
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-mvm-yellow/0 via-mvm-yellow/10 to-mvm-yellow/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center space-x-1 sm:space-x-2">
                  <span className="hidden sm:inline">BİZE ULAŞIN</span>
                  <span className="sm:hidden">ULAŞIN</span>
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
