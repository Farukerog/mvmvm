import { useEffect, useState } from 'react';
import logoPath from '@assets/sarı_1753958918196.png';

interface PageLoaderProps {
  isLoading?: boolean;
}

export default function PageLoader({ isLoading = true }: PageLoaderProps) {
  const [show, setShow] = useState(isLoading);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsExiting(true);
      
      const hideTimer = setTimeout(() => {
        setShow(false);
      }, 1000);

      return () => clearTimeout(hideTimer);
    } else {
      setShow(true);
      setIsExiting(false);
    }
  }, [isLoading]);

  if (!show) return null;

  return (
    <div className={`fixed top-0 left-0 w-full h-full bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center z-[9999] overflow-hidden
      ${isExiting ? 'animate-screen-slide-up' : ''}
    `}>
      {/* Animated background elements */}
      <div className="absolute inset-0">
        {/* Geometric shapes */}
        <div className="absolute top-20 left-20 w-32 h-32 border border-mvm-yellow/20 rotate-45 animate-float-slow"></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 border border-mvm-yellow/10 rotate-12 animate-float-reverse"></div>
        <div className="absolute top-1/2 left-10 w-16 h-16 bg-mvm-yellow/5 rounded-full animate-pulse-gentle"></div>
        <div className="absolute top-1/3 right-10 w-20 h-20 bg-mvm-yellow/3 rounded-full animate-pulse-gentle" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Main content */}
      <div className={`relative text-center transform transition-all duration-1000 ease-out
        ${isExiting ? 'scale-110 opacity-0 blur-sm' : 'scale-100 opacity-100'}
      `}>
        {/* Logo container with glow */}
        <div className="relative mb-8">
          {/* Glowing background */}
          <div className="absolute inset-0 w-32 h-32 bg-mvm-yellow/10 rounded-full blur-2xl animate-glow-pulse"></div>
          
          {/* Main logo */}
          <img 
            src={logoPath} 
            alt="MVM Logo" 
            className="w-32 h-auto relative z-10 filter drop-shadow-lg animate-logo-breathe"
          />
          
          {/* Subtle ring */}
          <div className="absolute inset-0 w-32 h-32 border border-mvm-yellow/30 rounded-full animate-rotate-slow"></div>
        </div>

        {/* Company name */}
        <h1 className="text-2xl font-bold text-white mb-2 tracking-wider">
          <span className="text-mvm-yellow">MVM</span> GAYRİMENKUL
        </h1>
        
        {/* Subtitle */}
        <p className="text-gray-400 text-sm mb-6 animate-text-fade">
          Gayrimenkul Danışmanlığı
        </p>

        {/* Loading indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div className="w-2 h-2 bg-mvm-yellow rounded-full animate-bounce-1"></div>
          <div className="w-2 h-2 bg-mvm-yellow rounded-full animate-bounce-2"></div>
          <div className="w-2 h-2 bg-mvm-yellow rounded-full animate-bounce-3"></div>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-24 h-0.5 bg-gradient-to-r from-transparent via-mvm-yellow to-transparent animate-line-grow"></div>
    </div>
  );
}