import { useQuery } from "@tanstack/react-query";
import { Property, Consultant } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, MapPin, Square, Bath, Bed } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function PropertyListings() {
  const [, setLocation] = useLocation();
  const [cardImageIndexes, setCardImageIndexes] = useState<{[key: string]: number}>({});
  
  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: consultants = [] } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
  });

  const getConsultant = (consultantId: string) => {
    return consultants.find(c => c.id === consultantId);
  };

  const getPropertyImages = (property: Property) => {
    if (property.images && property.images.length > 0) {
      return property.images;
    }
    return property.imageUrl ? [property.imageUrl] : [];
  };

  const nextCardImage = (propertyId: string, images: string[], e: React.MouseEvent) => {
    e.stopPropagation();
    setCardImageIndexes(prev => {
      const currentIndex = prev[propertyId] || 0;
      return {
        ...prev,
        [propertyId]: currentIndex === images.length - 1 ? 0 : currentIndex + 1
      };
    });
  };

  const prevCardImage = (propertyId: string, images: string[], e: React.MouseEvent) => {
    e.stopPropagation();
    setCardImageIndexes(prev => {
      const currentIndex = prev[propertyId] || 0;
      return {
        ...prev,
        [propertyId]: currentIndex === 0 ? images.length - 1 : currentIndex - 1
      };
    });
  };

  const getCurrentCardImage = (propertyId: string, images: string[]) => {
    const currentIndex = cardImageIndexes[propertyId] || 0;
    return images[currentIndex] || images[0];
  };

  // En son eklenen 4 ilanı al (id'ye göre sıralayarak)
  const latestProperties = properties
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 4);

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="mvm-yellow-text text-3xl font-bold text-center mb-12">İLANLARIMIZ</h2>
          
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-gray-700 border-t-mvm-yellow rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-mvm-yellow font-semibold">İlanlar yükleniyor...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="mvm-yellow-text text-3xl font-bold text-center mb-12">İLANLARIMIZ</h2>
        
        {properties.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p className="text-xl">Henüz ilan bulunmamaktadır.</p>
            <p className="text-sm mt-2">Yakında yeni ilanlar eklenecektir.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-8">
            {latestProperties.map((property) => {
              const images = getPropertyImages(property);
              const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
              
              return (
                <Card 
                  key={property.id} 
                  className="bg-white border border-gray-200 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 cursor-pointer group overflow-hidden h-fit"
                  onClick={() => setLocation(`/property/${property.id}`)}
                >
                  <CardContent className="p-0">
                    <div className="flex flex-col lg:flex-row">
                      {/* Property Image */}
                      <div className="relative w-full lg:w-64 h-40 lg:h-36 flex-shrink-0">
                        <img 
                          src={getCurrentCardImage(property.id, images) || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"} 
                          alt={property.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        
                        {/* Navigation arrows */}
                        {images.length > 1 && (
                          <>
                            <button 
                              onClick={(e) => prevCardImage(property.id, images, e)}
                              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => nextCardImage(property.id, images, e)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        
                        {/* Image counter */}
                        {images.length > 1 && (
                          <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
                            {(cardImageIndexes[property.id] || 0) + 1} / {images.length}
                          </div>
                        )}
                        
                        {/* Heart icon */}
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/70 text-white px-2 py-1 rounded text-sm">
                          <span>❤️</span>
                          <span>{Math.floor(Math.random() * 10) + 1}</span>
                        </div>

                        {/* Image dots indicator */}
                        {images.length > 1 && (
                          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-1">
                            {images.map((_, index) => (
                              <div 
                                key={index}
                                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                                  index === (cardImageIndexes[property.id] || 0) 
                                    ? 'bg-white' 
                                    : 'bg-white/50'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Property Info */}
                      <div className="flex-1 p-4">
                        <div className="flex flex-col lg:flex-row lg:justify-between h-full">
                          <div className="flex-1 lg:pr-4">
                            {/* Price */}
                            <div className="text-xl lg:text-2xl font-bold text-black mb-2">
                              ₺ {property.price.toLocaleString('tr-TR')}
                            </div>
                            
                            {/* Title and Location */}
                            <h3 className="text-base lg:text-lg font-semibold text-black mb-1 line-clamp-1">{property.title}</h3>
                            <div className="flex items-center text-gray-600 mb-3">
                              <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                              <span className="text-sm line-clamp-1">{property.location}</span>
                            </div>
                            
                            {/* Property details */}
                            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                              {property.brutArea && (
                                <div>
                                  <span className="font-medium">Brüt:</span> {property.brutArea} m²
                                </div>
                              )}
                              {property.netArea && (
                                <div>
                                  <span className="font-medium">Net:</span> {property.netArea} m²
                                </div>
                              )}
                              {property.rooms && (
                                <div className="col-span-2">
                                  <span className="font-medium">Oda:</span> {property.rooms}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Consultant Info */}
                          {consultant && (
                            <div className="flex lg:flex-col items-center lg:text-center mt-4 lg:mt-0 lg:w-20">
                              <img 
                                src={consultant.imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                                alt={consultant.name}
                                className="w-10 h-10 lg:w-12 lg:h-12 rounded-full border-2 border-orange-500 object-cover mr-3 lg:mr-0 lg:mb-2"
                              />
                              <div className="flex-1 lg:flex-none">
                                <div className="text-xs font-medium text-black line-clamp-1">{consultant.name}</div>
                                <div className="text-xs text-gray-500 line-clamp-1">{consultant.title}</div>
                                <div className="w-6 h-6 lg:w-8 lg:h-8 bg-orange-500 rounded flex items-center justify-center mt-1 lg:mt-2 lg:mx-auto">
                                  <span className="text-white text-xs font-bold">MK</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        
        {properties.length > 0 && (
          <div className="text-center mt-12">
            <Button 
              className="bg-mvm-yellow text-black px-8 py-3 rounded-lg font-semibold hover:bg-yellow-500 transition-colors"
              onClick={() => setLocation('/properties')}
            >
              Tüm İlanları Gör
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
