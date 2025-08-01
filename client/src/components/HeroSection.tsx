import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

interface HeroImage {
  id: string;
  imageUrl: string;
  title?: string;
  order: number;
}

export default function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const { data: heroImages = [] } = useQuery<HeroImage[]>({
    queryKey: ["/api/hero-images"],
  });

  // Fallback images if no admin images are set
  const fallbackImages = [
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080',
    'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080',
    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080',
    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080',
    'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080'
  ];

  // Use admin images if available, otherwise use fallback
  const backgroundImages = heroImages.length > 0 
    ? heroImages.sort((a, b) => a.order - b.order).map(img => img.imageUrl)
    : fallbackImages;

  // Get current image title
  const currentImageTitle = heroImages.length > 0 
    ? heroImages.sort((a, b) => a.order - b.order)[currentImageIndex]?.title 
    : 'Konya\'da Emlak Sektörünün Öncü Firması';

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        (prevIndex + 1) % backgroundImages.length
      );
    }, 4000); // Her 4 saniyede bir değişir

    return () => clearInterval(interval);
  }, [backgroundImages.length]);

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden -mt-1">
      {backgroundImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ${
            index === currentImageIndex ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ backgroundImage: `url(${image})` }}
        />
      ))}
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      <div className="relative z-10 text-center">
        <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
          {currentImageTitle || "Konya'da Emlak Sektörünün Öncü Firması"}
        </h1>
      </div>
      
      {/* Carousel indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
        {backgroundImages.map((_, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-colors duration-300 ${
              index === currentImageIndex ? 'bg-mvm-yellow' : 'bg-white bg-opacity-50'
            }`}
            onClick={() => setCurrentImageIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}
