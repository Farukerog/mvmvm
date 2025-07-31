import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Instagram, Linkedin, Facebook } from "lucide-react";
import mvmLogo from "@assets/mvmlogosiyah_1753957388539.png";

export default function Header() {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black header-height">
      {/* Top header bar */}
      <div className="bg-black border-b border-gray-800 black-header">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          {/* Contact info */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <span className="text-sm">444 68 63</span>
              <span className="text-gray-400">|</span>
              <span className="text-sm">mvmgayrimenkul.com</span>
            </div>
          </div>
          
          {/* Social media icons only */}
          <div className="flex items-center space-x-4">
            <a href="https://instagram.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <Instagram size={18} />
            </a>
            <a href="https://linkedin.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <Linkedin size={18} />
            </a>
            <a href="https://facebook.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <Facebook size={18} />
            </a>
          </div>
        </div>
      </div>
      
      {/* Navigation bar */}
      <nav className="mvm-yellow yellow-header">
        <div className="max-w-7xl mx-auto px-4 h-full">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center">
              <a href="/">
                <img src={mvmLogo} alt="MVM Logo" className="h-10 ml-8 cursor-pointer hover:opacity-80 transition-opacity" />
              </a>
            </div>
            
            <div className="flex items-center space-x-8">
              <a href="/" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">ANA SAYFA</a>
              <a href="/ilanlar" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">İLANLAR</a>
              <a href="/ekibimiz" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">EKİBİMİZ</a>
              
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
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Hakkımızda</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Vizyonumuz</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Misyonumuz</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Referanslarımız</a>
                  </div>
                </div>
              </div>

              {/* HİZMETLERİMİZ Dropdown */}
              <div className="relative group">
                <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors flex items-center">
                  HİZMETLERİMİZ
                  <svg className="w-4 h-4 ml-1 transform group-hover:rotate-180 transition-transform duration-200" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </a>
                <div className="absolute top-full left-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="py-2">
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Gayrimenkul Danışmanlığı</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Emlak Değerleme</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Yatırım Danışmanlığı</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Proje Geliştirme</a>
                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-mvm-yellow hover:text-black transition-colors">Pazarlama Hizmetleri</a>
                  </div>
                </div>
              </div>
              
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">İLANLAR</a>
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">MEDYA</a>
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">İLETİŞİM</a>
            </div>

            <div className="flex items-center">
              <button
                className="bg-gradient-to-r from-black to-gray-900 text-white hover:from-gray-900 hover:to-black font-semibold text-sm px-6 py-2.5 mr-8 rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5 border border-gray-700 hover:border-mvm-yellow group relative overflow-hidden"
                onClick={() => {
                  document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-mvm-yellow/0 via-mvm-yellow/10 to-mvm-yellow/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center space-x-2">
                  <span>BİZE ULAŞIN</span>
                  <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
