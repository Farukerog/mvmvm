import { useQuery } from "@tanstack/react-query";
import { Property, Consultant } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, MapPin, Square, Bath, Bed, Star } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function PropertyListings() {
  const [, setLocation] = useLocation();
  const [cardImageIndexes, setCardImageIndexes] = useState<{[key: string]: number}>({});
  
  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  // Sadece aktif ilanları al
  const activeProperties = properties.filter(property => property.status === 'active');
  
  // Öne çıkan ilanları al (en fazla 5 adet)
  const featuredProperties = activeProperties.filter(property => property.isFeatured).slice(0, 5);
  
  // Diğer ilanları al (öne çıkanlar hariç)
  const otherProperties = activeProperties.filter(property => !property.isFeatured);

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

  // En son eklenen 4 ilanı al (sadece aktif ve öne çıkan olmayanlar)
  const latestProperties = otherProperties
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 4);

  if (isLoading) {
    return (
      <section className="py-8 sm:py-16">
        <div className="max-w-7xl mx-auto px-2 sm:px-4">
          <h2 className="mvm-yellow-text text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">İLANLARIMIZ</h2>
          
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
    <section className="py-8 sm:py-16">
      <div className="max-w-7xl mx-auto px-2 sm:px-4">
        <h2 className="mvm-yellow-text text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">İLANLARIMIZ</h2>
        
        {activeProperties.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p className="text-xl">Henüz ilan bulunmamaktadır.</p>
            <p className="text-sm mt-2">Yakında yeni ilanlar eklenecektir.</p>
          </div>
        ) : (
          <>
            {/* Öne Çıkan İlanlar */}
            {featuredProperties.length > 0 && (
              <div className="mb-12 sm:mb-16">
                <div className="flex items-center justify-center mb-6 sm:mb-8">
                  <Star className="text-yellow-500 mr-1 sm:mr-2 h-5 w-5 sm:h-6 sm:w-6 fill-current" />
                  <h3 className="mvm-yellow-text text-lg sm:text-2xl font-bold">ÖNE ÇIKAN İLANLAR</h3>
                  <Star className="text-yellow-500 ml-1 sm:ml-2 h-5 w-5 sm:h-6 sm:w-6 fill-current" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                  {featuredProperties.map((property) => {
                    const images = getPropertyImages(property);
                    const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
                    
                    return (
                      <div 
                        key={property.id} 
                        className="bg-white border-2 border-yellow-400 rounded-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group overflow-hidden relative"
                        onClick={() => setLocation(`/property/${property.id}`)}
                      >
                        {/* Öne Çıkan Badge */}
                        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 z-10 bg-yellow-400 text-black px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold flex items-center">
                          <Star className="w-3 h-3 sm:w-4 sm:h-4 mr-1 fill-current" />
                          <span className="hidden sm:inline">ÖNE ÇIKAN</span>
                          <span className="sm:hidden">ÖNE ÇIK.</span>
                        </div>
                        
                        {/* Property Image */}
                        <div className="relative h-40 sm:h-48">
                          <img 
                            src={getCurrentCardImage(property.id, images) || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"}
                            alt={property.title} 
                            className="w-full h-40 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          
                          {/* Image Navigation */}
                          {images.length > 1 && (
                            <>
                              <button
                                onClick={(e) => prevCardImage(property.id, images, e)}
                                className="absolute left-1 sm:left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-70 text-white p-1 rounded-full hover:bg-opacity-90 transition-all"
                              >
                                <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                              </button>
                              <button
                                onClick={(e) => nextCardImage(property.id, images, e)}
                                className="absolute right-1 sm:right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-70 text-white p-1 rounded-full hover:bg-opacity-90 transition-all"
                              >
                                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                              </button>
                            </>
                          )}
                          
                          {/* Photo Indicators */}
                          {images.length > 1 && (
                            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
                              {images.map((_, index) => (
                                <div
                                  key={index}
                                  className={`w-2 h-2 rounded-full ${ 
                                    index === (cardImageIndexes[property.id] || 0) 
                                      ? 'bg-white' 
                                      : 'bg-white bg-opacity-50'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        
                        {/* Property Details */}
                        <div className="p-3 sm:p-4">
                          <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-2 group-hover:text-mvm-yellow transition-colors line-clamp-2">
                            {property.title}
                          </h3>
                          
                          <div className="flex items-center text-gray-600 mb-2 sm:mb-3">
                            <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" />
                            <span className="text-xs sm:text-sm truncate">{property.location}</span>
                          </div>
                          
                          <div className="flex items-center justify-between mb-2 sm:mb-3">
                            <span className="text-lg sm:text-2xl font-bold text-mvm-yellow">
                              ₺ {property.price.toLocaleString('tr-TR')}
                            </span>
                            <span className="bg-mvm-yellow text-black px-2 py-1 rounded text-xs sm:text-sm font-medium">
                              {property.listingType || 'Satılık'}
                            </span>
                          </div>
                          
                          {/* Property Features */}
                          <div className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3">
                            {property.roomConfiguration && (
                              <div className="flex items-center">
                                <Bed className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                <span className="text-xs sm:text-sm">{property.roomConfiguration}</span>
                              </div>
                            )}
                            {property.bathrooms && (
                              <div className="flex items-center">
                                <Bath className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                <span className="text-xs sm:text-sm">{property.bathrooms}</span>
                              </div>
                            )}
                            {property.brutArea && (
                              <div className="flex items-center">
                                <Square className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                <span className="text-xs sm:text-sm">{property.brutArea} m²</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Consultant Info */}
                          {consultant && (
                            <div className="border-t pt-3">
                              <div className="flex items-center">
                                <img 
                                  src={consultant.imageUrl || '/placeholder-consultant.jpg'} 
                                  alt={consultant.name}
                                  className="w-8 h-8 rounded-full object-cover mr-2"
                                />
                                <div>
                                  <p className="text-sm font-medium text-gray-800">{consultant.name}</p>
                                  <p className="text-xs text-gray-600">{consultant.title}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Diğer İlanlar */}
            {latestProperties.length > 0 && (
              <div className="mb-8">
                <h3 className="mvm-yellow-text text-2xl font-bold text-center mb-8">SON EKLENEN İLANLAR</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {latestProperties.map((property) => {
                    const images = getPropertyImages(property);
                    const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
                    
                    return (
                      <div 
                        key={property.id} 
                        className="bg-white border border-gray-200 rounded-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group overflow-hidden"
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
                              <div className="text-2xl font-bold text-black mb-2">
                                ₺ {property.price.toLocaleString('tr-TR')}
                              </div>
                              
                              {/* Title and Location */}
                              <h3 className="text-lg font-semibold text-black mb-1">{property.title}</h3>
                              <div className="flex items-center text-gray-600 mb-3">
                                <MapPin className="w-4 h-4 mr-1" />
                                <span className="text-sm">{property.location}</span>
                              </div>
                            </div>
                            
                            {/* Consultant Info */}
                            {consultant && (
                              <div className="text-center">
                                <img 
                                  src={consultant.imageUrl || '/placeholder-consultant.jpg'} 
                                  alt={consultant.name}
                                  className="w-12 h-12 rounded-full object-cover mx-auto mb-1"
                                />
                                <span className="text-white text-xs font-bold">MK</span>
                              </div>
                            )}
                          </div>
                          
                          {/* Property details */}
                          <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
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
                              <div>
                                <span className="font-medium">Oda:</span> {property.rooms}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
        
        {activeProperties.length > 0 && (
          <div className="text-center mt-12">
            <button 
              style={{
                backgroundColor: '#ead825',
                color: '#000000',
                padding: '12px 32px',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '16px',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease',
                opacity: '1',
                visibility: 'visible',
                display: 'inline-block'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#d4bd1f';
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#ead825';
                e.currentTarget.style.transform = 'scale(1)';
              }}
              onClick={() => setLocation('/properties')}
            >
              Tüm İlanları Gör
            </button>
          </div>
        )}
      </div>
    </section>
  );
}