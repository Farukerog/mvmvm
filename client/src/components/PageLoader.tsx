import { useEffect, useState, useRef } from 'react';
import logoPath from '@assets/sarı_1753958918196.png';

interface PageLoaderProps {
  isLoading?: boolean;
}

export default function PageLoader({ isLoading = true }: PageLoaderProps) {
  const [show, setShow] = useState(isLoading);
  const [loaderOpacity, setLoaderOpacity] = useState(1);
  const [logoStyle, setLogoStyle] = useState({
    transform: 'scale(1)',
    filter: 'blur(0px)',
    opacity: 1
  });
  const logoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!isLoading) {
      // Logo kaybolma animasyonu
      setLogoStyle({
        transform: 'scale(1.4)',
        filter: 'blur(20px)',
        opacity: 0
      });

      // Loader fade out
      const fadeTimer = setTimeout(() => {
        setLoaderOpacity(0);
      }, 600);

      // Loader hide
      const hideTimer = setTimeout(() => {
        setShow(false);
      }, 1200);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    } else {
      setShow(true);
      setLoaderOpacity(1);
      setLogoStyle({
        transform: 'scale(1)',
        filter: 'blur(0px)',
        opacity: 1
      });
    }
  }, [isLoading]);

  if (!show) return null;

  return (
    <div 
      className="fixed top-0 left-0 w-full h-full bg-black flex items-center justify-center z-[9999] transition-opacity duration-500"
      style={{ opacity: loaderOpacity }}
    >
      <img 
        ref={logoRef}
        src={logoPath} 
        alt="MVM Logo" 
        className="w-28 h-auto transition-all duration-700 ease-out animate-pulse" 
        style={logoStyle}
      />
    </div>
  );
}