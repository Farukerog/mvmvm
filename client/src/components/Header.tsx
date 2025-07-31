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
              <img src={mvmLogo} alt="MVM Logo" className="h-10 ml-8" />
            </div>
            
            <div className="flex items-center space-x-8">
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">ANA SAYFA</a>
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">KURUMSAL</a>
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">HİZMETLERİMİZ</a>
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">İLANLAR</a>
              <a href="#" className="text-black font-semibold text-sm hover:text-gray-700 transition-colors">EKİBİMİZ</a>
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
