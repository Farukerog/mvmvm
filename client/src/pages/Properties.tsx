import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Property, Consultant } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, MapPin, Square, Bath, Bed, Phone, Mail, Search, Filter } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getAllCities, getDistrictsOfCity, getNeighborhoodsOfDistrict } from "@/data/turkishCities";
import { useLocation } from "wouter";

export default function Properties() {
  const [, setLocation] = useLocation();
  
  const { data: properties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: consultants = [] } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
  });

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [cardImageIndexes, setCardImageIndexes] = useState<{[key: string]: number}>({});
  
  // Filtreleme state'leri
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("");
  const [priceRange, setPriceRange] = useState<string>("");
  const [propertyType, setPropertyType] = useState<string>("");

  // Filtrelenmiş properties
  const filteredProperties = properties.filter(property => {
    // City filter
    if (selectedCity && selectedCity !== "all" && property.city !== selectedCity) {
      return false;
    }
    
    // District filter
    if (selectedDistrict && selectedDistrict !== "all" && property.district !== selectedDistrict) {
      return false;
    }
    
    // Neighborhood filter
    if (selectedNeighborhood && selectedNeighborhood !== "all" && property.neighborhood !== selectedNeighborhood) {
      return false;
    }
    
    // Price range filter
    if (priceRange && priceRange !== "all") {
      const price = property.price;
      if (priceRange === "0-500000" && price > 500000) return false;
      if (priceRange === "500000-1000000" && (price < 500000 || price > 1000000)) return false;
      if (priceRange === "1000000-2000000" && (price < 1000000 || price > 2000000)) return false;
      if (priceRange === "2000000-5000000" && (price < 2000000 || price > 5000000)) return false;
      if (priceRange === "5000000+" && price < 5000000) return false;
    }
    
    // Property type filter
    if (propertyType && propertyType !== "all") {
      const typeMap: { [key: string]: string } = {
        "daire": "Daire",
        "villa": "Villa", 
        "ofis": "Ofis",
        "arsa": "Arsa",
        "isyeri": "İş Yeri"
      };
      if (property.propertyType !== typeMap[propertyType]) return false;
    }
    
    return true;
  });

  // Fotoğraf carousel kontrolü
  const nextImage = () => {
    if (selectedProperty?.images && selectedProperty.images.length > 0) {
      setCurrentImageIndex((prev) => 
        prev === selectedProperty.images!.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (selectedProperty?.images && selectedProperty.images.length > 0) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? selectedProperty.images!.length - 1 : prev - 1
      );
    }
  };

  // Klavye kontrolü
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (selectedProperty) {
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'Escape') setSelectedProperty(null);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedProperty]);

  const getConsultant = (consultantId: string) => {
    return consultants.find(c => c.id === consultantId);
  };

  const getPropertyImages = (property: Property) => {
    if (property.images && property.images.length > 0) {
      return property.images;
    }
    return property.imageUrl ? [property.imageUrl] : [];
  };

  // Property kartı için fotoğraf navigation
  const nextCardImage = (propertyId: string, images: string[], e: React.MouseEvent) => {
    e.stopPropagation(); // Card click'ini engelle
    setCardImageIndexes(prev => {
      const currentIndex = prev[propertyId] || 0;
      return {
        ...prev,
        [propertyId]: currentIndex === images.length - 1 ? 0 : currentIndex + 1
      };
    });
  };

  const prevCardImage = (propertyId: string, images: string[], e: React.MouseEvent) => {
    e.stopPropagation(); // Card click'ini engelle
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

  if (propertiesLoading) {
    return (
      <div className="bg-black text-white min-h-screen">
        <Header />
        <div className="pt-20 flex items-center justify-center py-16">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-gray-700 border-t-mvm-yellow rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-mvm-yellow font-semibold">İlanlar yükleniyor...</p>
          </div>
        </div>
      </div>
    );
  }

  // Filtreleme fonksiyonları
  const handleCityChange = (value: string) => {
    setSelectedCity(value);
    setSelectedDistrict("");
    setSelectedNeighborhood("");
  };

  const handleDistrictChange = (value: string) => {
    setSelectedDistrict(value);
    setSelectedNeighborhood("");
  };

  const clearFilters = () => {
    setSelectedCity("");
    setSelectedDistrict("");
    setSelectedNeighborhood("");
    setPriceRange("");
    setPropertyType("");
  };

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23404040' fill-opacity='0.05' fill-rule='evenodd'%3E%3Cpath d='m0 40h40v-40h-40z'/%3E%3Cpath d='m20 0c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 2c-9.941 0-18 8.059-18 18s8.059 18 18 18 18-8.059 18-18-8.059-18-18-18z'/%3E%3C/g%3E%3C/svg%3E")`,
        backgroundColor: "#1a1a1a"
      }}
    >
      <Header />
      
      <main className="pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex gap-6">
            {/* Sol Sidebar - Filtreler */}
            <div className="w-80 flex-shrink-0">
              <div className="bg-gray-900 rounded-lg p-6 sticky top-24">
                <div className="flex items-center gap-3 mb-6">
                  <Filter className="w-5 h-5 text-mvm-yellow" />
                  <h2 className="text-xl font-semibold text-mvm-yellow">Filtrele</h2>
                </div>
                
                <div className="space-y-6">
                  {/* Şehir Seçimi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Şehir</label>
                    <Select value={selectedCity} onValueChange={handleCityChange}>
                      <SelectTrigger className="bg-black border-gray-700 text-white">
                        <SelectValue placeholder="Şehir Seçin" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="all" className="text-white">Tüm Şehirler</SelectItem>
                        {getAllCities().map((city) => (
                          <SelectItem key={city} value={city} className="text-white">
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* İlçe Seçimi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">İlçe</label>
                    <Select 
                      value={selectedDistrict} 
                      onValueChange={handleDistrictChange}
                      disabled={!selectedCity || selectedCity === "all"}
                    >
                      <SelectTrigger className="bg-black border-gray-700 text-white disabled:bg-gray-800 disabled:text-gray-500">
                        <SelectValue placeholder="İlçe Seçin" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="all" className="text-white">Tüm İlçeler</SelectItem>
                        {selectedCity && selectedCity !== "all" && getDistrictsOfCity(selectedCity).map((district) => (
                          <SelectItem key={district} value={district} className="text-white">
                            {district}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Mahalle Seçimi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Mahalle</label>
                    <Select 
                      value={selectedNeighborhood} 
                      onValueChange={setSelectedNeighborhood}
                      disabled={!selectedDistrict || selectedDistrict === "all"}
                    >
                      <SelectTrigger className="bg-black border-gray-700 text-white disabled:bg-gray-800 disabled:text-gray-500">
                        <SelectValue placeholder="Mahalle Seçin" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="all" className="text-white">Tüm Mahalleler</SelectItem>
                        {selectedDistrict && selectedDistrict !== "all" && getNeighborhoodsOfDistrict(selectedDistrict).map((neighborhood) => (
                          <SelectItem key={neighborhood} value={neighborhood} className="text-white">
                            {neighborhood}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Fiyat Aralığı */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Fiyat Aralığı</label>
                    <Select value={priceRange} onValueChange={setPriceRange}>
                      <SelectTrigger className="bg-black border-gray-700 text-white">
                        <SelectValue placeholder="Fiyat Aralığı" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="all" className="text-white">Tüm Fiyatlar</SelectItem>
                        <SelectItem value="0-500000" className="text-white">500.000 TL'ye kadar</SelectItem>
                        <SelectItem value="500000-1000000" className="text-white">500.000 - 1.000.000 TL</SelectItem>
                        <SelectItem value="1000000-2000000" className="text-white">1.000.000 - 2.000.000 TL</SelectItem>
                        <SelectItem value="2000000-5000000" className="text-white">2.000.000 - 5.000.000 TL</SelectItem>
                        <SelectItem value="5000000+" className="text-white">5.000.000 TL üzeri</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Emlak Tipi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Emlak Tipi</label>
                    <Select value={propertyType} onValueChange={setPropertyType}>
                      <SelectTrigger className="bg-black border-gray-700 text-white">
                        <SelectValue placeholder="Emlak Tipi" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="all" className="text-white">Tüm Tipler</SelectItem>
                        <SelectItem value="daire" className="text-white">Daire</SelectItem>
                        <SelectItem value="villa" className="text-white">Villa</SelectItem>
                        <SelectItem value="ofis" className="text-white">Ofis</SelectItem>
                        <SelectItem value="arsa" className="text-white">Arsa</SelectItem>
                        <SelectItem value="isyeri" className="text-white">İşyeri</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3 pt-4">
                    <Button 
                      className="w-full bg-mvm-yellow text-black font-semibold hover:bg-yellow-500"
                      onClick={() => {
                        // Apply filters logic
                      }}
                    >
                      Filtrele
                    </Button>
                    <Button 
                      onClick={clearFilters}
                      variant="outline" 
                      className="w-full border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      Filtreleri Temizle
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sağ İçerik Alanı - İlanlar */}
            <div className="flex-1">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-white mb-2">İlanlar</h1>
                <p className="text-gray-400">{filteredProperties.length} ilan bulundu</p>
              </div>
              {filteredProperties.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-mvm-yellow text-6xl mb-4">🏠</div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {properties.length === 0 ? "Henüz ilan eklenmemiş" : "Arama kriterlerinize uygun ilan bulunamadı"}
                  </h3>
                  <p className="text-gray-300">
                    {properties.length === 0 ? "Yakında burada ilanlarımızı görüntüleyebileceksiniz." : "Filtreleri değiştirerek tekrar deneyebilirsiniz."}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredProperties.map((property) => {
                  const images = getPropertyImages(property);
                  const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
                  
                  return (
                    <Card 
                      key={property.id} 
                      className="border border-gray-200 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group overflow-hidden"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23404040' fill-opacity='0.05' fill-rule='evenodd'%3E%3Cpath d='m0 40h40v-40h-40z'/%3E%3Cpath d='m20 0c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 2c-9.941 0-18 8.059-18 18s8.059 18 18 18 18-8.059 18-18-8.059-18-18-18z'/%3E%3C/g%3E%3C/svg%3E")`,
                        backgroundColor: "#1a1a1a"
                      }}
                      onClick={() => setLocation(`/property/${property.id}`)}
                    >
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* Property Image */}
                          <div className="relative w-80 h-48">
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
                          <div className="flex-1 p-4 flex">
                            <div className="flex-1">
                              {/* Price */}
                              <div className="text-2xl font-bold text-mvm-yellow mb-2">
                                ₺ {property.price.toLocaleString('tr-TR')}
                              </div>
                              
                              {/* Reference and verified badge */}
                              <div className="flex items-center gap-2 mb-3">
                                {property.referenceNo && (
                                  <span className="text-sm text-gray-300">Referans no: {property.referenceNo}</span>
                                )}
                                <div className="bg-green-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                                  <span>✓</span>
                                  <span>Doğrulandı</span>
                                </div>
                              </div>

                              {/* Title */}
                              <h3 className="font-semibold text-lg mb-2 text-white">
                                {property.title}
                              </h3>
                              
                              {/* Location */}
                              <div className="flex items-center text-gray-300 mb-3">
                                <MapPin className="w-4 h-4 mr-1" />
                                <span className="text-sm">{property.location}</span>
                              </div>

                              {/* Property details */}
                              <div className="flex items-center gap-4 text-sm text-gray-300">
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
                                  <div className="flex items-center">
                                    <span>{property.rooms}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Consultant Info */}
                            {consultant && (
                              <div className="flex flex-col items-center text-center w-24">
                                <img 
                                  src={consultant.imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                                  alt={consultant.name}
                                  className="w-12 h-12 rounded-full border-2 border-mvm-yellow object-cover mb-2"
                                />
                                <div className="text-xs font-medium text-white">{consultant.name}</div>
                                <div className="text-xs text-gray-300">{consultant.title}</div>
                                {consultant.phone && (
                                  <div className="text-xs text-gray-300 mt-1">{consultant.phone}</div>
                                )}
                                <div className="mt-2">
                                  <div className="w-8 h-8 bg-mvm-yellow rounded flex items-center justify-center">
                                    <span className="text-black text-xs font-bold">MK</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            {/* Close Button */}
            <button 
              onClick={() => setSelectedProperty(null)}
              className="absolute top-4 right-4 z-10 bg-black/80 text-white p-2 rounded-full hover:bg-black/90 transition-colors"
            >
              ✕
            </button>
            
            <div className="flex h-[80vh]">
              {/* Left side - Image Carousel */}
              <div className="flex-1 relative bg-gray-100">
                {(() => {
                  const images = getPropertyImages(selectedProperty);
                  return images.length > 0 ? (
                    <>
                      <img 
                        src={images[currentImageIndex]}
                        alt={selectedProperty.title}
                        className="w-full h-full object-cover"
                      />
                      
                      {images.length > 1 && (
                        <>
                          <button 
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                          >
                            <ChevronLeft className="w-6 h-6" />
                          </button>
                          <button 
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                          >
                            <ChevronRight className="w-6 h-6" />
                          </button>
                          
                          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                            {currentImageIndex + 1} / {images.length}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <span className="text-gray-500">Fotoğraf bulunamadı</span>
                    </div>
                  );
                })()}
              </div>

              {/* Right side - Property Details */}
              <div className="w-96 bg-white p-6 overflow-y-auto">
                <div className="mb-6">
                  <div className="text-3xl font-bold text-mvm-yellow mb-2">
                    ₺ {selectedProperty.price.toLocaleString('tr-TR')}
                  </div>
                  <Badge className="bg-gray-100 text-gray-800 font-medium">
                    {selectedProperty.propertyType}
                  </Badge>
                </div>

                {selectedProperty.referenceNo && (
                  <div className="text-sm text-gray-500 mb-2">
                    Referans no: {selectedProperty.referenceNo}
                  </div>
                )}

                <h2 className="text-xl font-semibold text-black mb-2">
                  {selectedProperty.title}
                </h2>

                <div className="flex items-center text-gray-600 mb-4">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{selectedProperty.location}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  {selectedProperty.brutArea && (
                    <div>
                      <span className="text-sm text-gray-500">Brüt:</span>
                      <div className="font-semibold text-black">{selectedProperty.brutArea} m²</div>
                    </div>
                  )}
                  {selectedProperty.netArea && (
                    <div>
                      <span className="text-sm text-gray-500">Net:</span>
                      <div className="font-semibold text-black">{selectedProperty.netArea} m²</div>
                    </div>
                  )}
                  {selectedProperty.rooms && (
                    <div className="flex items-center">
                      <Bed className="w-5 h-5 mr-2 text-gray-500" />
                      <span className="font-semibold text-black">{selectedProperty.rooms}</span>
                    </div>
                  )}
                  {selectedProperty.bathrooms && (
                    <div className="flex items-center">
                      <Bath className="w-5 h-5 mr-2 text-gray-500" />
                      <span className="font-semibold text-black">{selectedProperty.bathrooms}</span>
                    </div>
                  )}
                </div>

                {selectedProperty.description && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-black mb-2">Açıklama</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {selectedProperty.description}
                    </p>
                  </div>
                )}

                {/* Consultant Information */}
                {selectedProperty.consultantId && (() => {
                  const consultant = getConsultant(selectedProperty.consultantId);
                  return consultant ? (
                    <div className="border-t pt-6 mt-6">
                      <h3 className="font-semibold text-black mb-4">Danışman</h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center mb-3">
                          <img 
                            src={consultant.imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                            alt={consultant.name}
                            className="w-12 h-12 rounded-full border-2 border-mvm-yellow mr-3 object-cover"
                          />
                          <div>
                            <h4 className="font-semibold text-black">{consultant.name}</h4>
                            <p className="text-sm text-gray-500">{consultant.title}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {consultant.phone && (
                            <a 
                              href={`tel:${consultant.phone}`}
                              className="flex items-center text-sm text-gray-600 hover:text-mvm-yellow transition-colors"
                            >
                              <Phone className="w-4 h-4 mr-2" />
                              {consultant.phone}
                            </a>
                          )}
                          {consultant.email && (
                            <a 
                              href={`mailto:${consultant.email}`}
                              className="flex items-center text-sm text-gray-600 hover:text-mvm-yellow transition-colors"
                            >
                              <Mail className="w-4 h-4 mr-2" />
                              {consultant.email}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null;
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}