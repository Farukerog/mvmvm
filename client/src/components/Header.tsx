import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import mvmLogo from "@assets/mvmlogosiyah_1753957388539.png";

export default function Header() {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black header-height">
      {/* Top header bar */}
      <div className="bg-black border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-1 flex items-center justify-between">
          {/* Contact info */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <span className="text-sm">444 68 63</span>
              <span className="text-gray-400">|</span>
              <span className="text-sm">mvmgayrimenkul.com</span>
            </div>
          </div>
          
          {/* Auth and social media */}
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-mvm-yellow text-black hover:bg-yellow-300 text-sm px-4 py-1"
              >
                Giriş Yap
              </Button>
            ) : (
              <div className="flex items-center space-x-4">
                <span className="text-sm">
                  Hoşgeldin, {user?.firstName || user?.email}
                </span>
                <Button 
                  onClick={() => window.location.href = "/api/logout"}
                  className="bg-red-600 text-white hover:bg-red-700 text-sm px-4 py-1"
                >
                  Çıkış
                </Button>
              </div>
            )}
            <a href="https://instagram.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-instagram text-lg"></i>
            </a>
            <a href="https://linkedin.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-linkedin text-lg"></i>
            </a>
            <a href="https://facebook.com" className="text-white hover:text-mvm-yellow transition-colors" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-facebook text-lg"></i>
            </a>
          </div>
        </div>
      </div>
      
      {/* Navigation bar */}
      <nav className="mvm-yellow">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center py-4 relative">
            <div className="absolute left-8">
              <img src={mvmLogo} alt="MVM Logo" className="h-8" />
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
          </div>
        </div>
      </nav>
    </header>
  );
}
