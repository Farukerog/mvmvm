import { useEffect, useState } from 'react';
import logoPath from '@assets/sarı_1753958918196.png';

interface PageLoaderProps {
  isLoading?: boolean;
}

export default function PageLoader({ isLoading = true }: PageLoaderProps) {
  const [show, setShow] = useState(isLoading);
  const [logoStyle, setLogoStyle] = useState({
    transform: 'scale(1)',
    filter: 'blur(0px)',
    opacity: 1
  });

  useEffect(() => {
    if (!isLoading) {
      // Logo büyüyerek ve bulanıklaşarak kaybolur
      setLogoStyle({
        transform: 'scale(1.5)',
        filter: 'blur(10px)',
        opacity: 0
      });

      const hideTimer = setTimeout(() => {
        setShow(false);
      }, 700);

      return () => clearTimeout(hideTimer);
    } else {
      setShow(true);
      setLogoStyle({
        transform: 'scale(1)',
        filter: 'blur(0px)',
        opacity: 1
      });
    }
  }, [isLoading]);

  if (!show) return null;

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-black flex items-center justify-center z-[9999]">
      <img 
        src={logoPath} 
        alt="MVM Logo" 
        className="w-28 h-auto animate-pulse transition-all duration-700 ease-out"
        style={logoStyle}
      />
    </div>
  );
}