import { useEffect, useState } from 'react';
import logoPath from '@assets/sarı_1753958918196.png';

interface PageLoaderProps {
  isLoading?: boolean;
}

export default function PageLoader({ isLoading = true }: PageLoaderProps) {
  const [show, setShow] = useState(isLoading);
  const [stage, setStage] = useState('loading'); // loading, expanding, fragmenting, fading
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, delay: number}>>([]);

  useEffect(() => {
    // Parçacık efektleri için rastgele pozisyonlar oluştur
    const particleArray = Array.from({length: 12}, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 0.8
    }));
    setParticles(particleArray);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      // Aşama 1: Logo büyüme
      setStage('expanding');
      
      const expandTimer = setTimeout(() => {
        // Aşama 2: Parçalanma efekti
        setStage('fragmenting');
      }, 800);

      const fragmentTimer = setTimeout(() => {
        // Aşama 3: Fade out
        setStage('fading');
      }, 1400);

      const hideTimer = setTimeout(() => {
        setShow(false);
      }, 2200);

      return () => {
        clearTimeout(expandTimer);
        clearTimeout(fragmentTimer);
        clearTimeout(hideTimer);
      };
    } else {
      setStage('loading');
      setShow(true);
    }
  }, [isLoading]);

  if (!show) return null;

  return (
    <div className={`fixed top-0 left-0 w-full h-full bg-black flex items-center justify-center z-[9999] overflow-hidden
      ${stage === 'fading' ? 'animate-fade-out' : ''}
    `}>
      {/* Animated background grid */}
      <div className="absolute inset-0">
        <div className="grid-background opacity-10"></div>
        {/* Animated circles */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-gradient-radial from-mvm-yellow/5 to-transparent animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-gradient-radial from-mvm-yellow/3 to-transparent animate-pulse-slower"></div>
      </div>

      {/* Particle effects */}
      {stage === 'fragmenting' && particles.map(particle => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 bg-mvm-yellow rounded-full animate-particle-explode"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`
          }}
        />
      ))}

      {/* Main logo container */}
      <div className="relative flex items-center justify-center">
        {/* Glowing ring effect */}
        <div className={`absolute w-40 h-40 rounded-full border-2 border-mvm-yellow/30 animate-spin-slow
          ${stage === 'expanding' ? 'scale-150 opacity-0' : ''}
          ${stage === 'fragmenting' ? 'scale-200 opacity-0' : ''}
          transition-all duration-1000 ease-out
        `}></div>
        
        {/* Secondary ring */}
        <div className={`absolute w-32 h-32 rounded-full border border-mvm-yellow/20 animate-spin-reverse
          ${stage === 'expanding' ? 'scale-125 opacity-0' : ''}
          ${stage === 'fragmenting' ? 'scale-175 opacity-0' : ''}
          transition-all duration-800 ease-out delay-200
        `}></div>

        {/* Main logo */}
        <img 
          src={logoPath} 
          alt="MVM Logo" 
          className={`w-28 h-auto relative z-10 transition-all duration-1000 ease-out
            ${stage === 'loading' ? 'animate-logo-float' : ''}
            ${stage === 'expanding' ? 'scale-125 brightness-150' : ''}
            ${stage === 'fragmenting' ? 'scale-150 blur-md opacity-50' : ''}
            ${stage === 'fading' ? 'scale-200 blur-xl opacity-0' : ''}
          `}
        />

        {/* Logo shadow/glow */}
        <div className={`absolute w-28 h-28 bg-mvm-yellow/20 rounded-full blur-xl
          ${stage === 'expanding' ? 'scale-150 opacity-50' : ''}
          ${stage === 'fragmenting' ? 'scale-200 opacity-25' : ''}
          ${stage === 'fading' ? 'scale-300 opacity-0' : ''}
          transition-all duration-1000 ease-out
        `}></div>
      </div>

      {/* Loading text */}
      <div className={`absolute bottom-32 left-1/2 transform -translate-x-1/2 text-center
        ${stage === 'fragmenting' || stage === 'fading' ? 'opacity-0 translate-y-4' : ''}
        transition-all duration-500 ease-out
      `}>
        <div className="text-mvm-yellow font-bold text-lg mb-2 animate-text-pulse">
          MVM GAYRİMENKUL
        </div>
        <div className="flex items-center gap-1 justify-center">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 bg-mvm-yellow rounded-full animate-dot-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}