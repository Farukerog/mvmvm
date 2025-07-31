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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {latestProperties.map((property) => {
              const images = getPropertyImages(property);
              const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
              
              return (
                <div 
                  key={property.id} 
                  className="border border-gray-200 rounded-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group overflow-hidden"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23404040' fill-opacity='0.05' fill-rule='evenodd'%3E%3Cpath d='m0 40h40v-40h-40z'/%3E%3Cpath d='m20 0c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 2c-9.941 0-18 8.059-18 18s8.059 18 18 18 18-8.059 18-18-8.059-18-18-18z'/%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundColor: "#1a1a1a"
                  }}
                  onClick={() => setLocation(`/property/${property.id}`)}
                >
                  {/* Property Image */}
                  <div className="relative h-64">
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
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        {/* Price */}
                        <div className="text-2xl font-bold text-mvm-yellow mb-2">
                          ₺ {property.price.toLocaleString('tr-TR')}
                        </div>
                        
                        {/* Title and Location */}
                        <h3 className="text-lg font-semibold text-white mb-1">{property.title}</h3>
                        <div className="flex items-center text-gray-300 mb-3">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span className="text-sm">{property.location}</span>
                        </div>
                      </div>
                      
                      {/* Consultant Info */}
                      {consultant && (
                        <div className="flex flex-col items-center text-center ml-4">
                          <img 
                            src={consultant.imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                            alt={consultant.name}
                            className="w-12 h-12 rounded-full border-2 border-mvm-yellow object-cover mb-2"
                          />
                          <div className="text-xs font-medium text-white">{consultant.name}</div>
                          <div className="text-xs text-gray-300">{consultant.title}</div>
                          <div className="w-8 h-8 bg-mvm-yellow rounded flex items-center justify-center mt-2">
                            <span className="text-black text-xs font-bold">MK</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Property details */}
                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-300">
                      {property.brutArea && (
                        <div>
                          <span className="font-medium text-mvm-yellow">Brüt:</span> {property.brutArea} m²
                        </div>
                      )}
                      {property.netArea && (
                        <div>
                          <span className="font-medium text-mvm-yellow">Net:</span> {property.netArea} m²
                        </div>
                      )}
                      {property.rooms && (
                        <div>
                          <span className="font-medium text-mvm-yellow">Oda:</span> {property.rooms}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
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
