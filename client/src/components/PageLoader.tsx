import { useEffect, useState } from 'react';
import logoPath from '@assets/sarı_1753958918196.png';

interface PageLoaderProps {
  isLoading?: boolean;
}

export default function PageLoader({ isLoading = true }: PageLoaderProps) {
  const [show, setShow] = useState(isLoading);
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    if (!isLoading) {
      setOpacity(0);
      const timer = setTimeout(() => setShow(false), 500);
      return () => clearTimeout(timer);
    } else {
      setShow(true);
      setOpacity(1);
    }
  }, [isLoading]);

  if (!show) return null;

  return (
    <div 
      className="fixed top-0 left-0 w-full h-full bg-black flex items-center justify-center z-[9999] transition-opacity duration-500"
      style={{ opacity }}
    >
      <img 
        src={logoPath} 
        alt="MVM Logo" 
        className="w-28 h-auto animate-pulse" 
      />
    </div>
  );
}