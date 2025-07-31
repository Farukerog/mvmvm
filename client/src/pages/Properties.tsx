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

export default function Properties() {
  const { data: properties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: consultants = [] } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
  });

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Filtreleme state'leri
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("");
  const [priceRange, setPriceRange] = useState<string>("");
  const [propertyType, setPropertyType] = useState<string>("");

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
    <div className="bg-black text-white min-h-screen">
      <Header />
      
      <main className="pt-20">
        {/* Filtreleme Bölümü */}
        <section className="py-8 bg-gray-900 border-b border-gray-800">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 mb-6">
              <Filter className="w-5 h-5 text-mvm-yellow" />
              <h2 className="text-xl font-semibold text-mvm-yellow">Filtrele</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Şehir Seçimi */}
              <div>
                <Select value={selectedCity} onValueChange={handleCityChange}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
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
                <Select 
                  value={selectedDistrict} 
                  onValueChange={handleDistrictChange}
                  disabled={!selectedCity || selectedCity === "all"}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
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
                <Select 
                  value={selectedNeighborhood} 
                  onValueChange={setSelectedNeighborhood}
                  disabled={!selectedDistrict || selectedDistrict === "all"}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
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
                <Select value={priceRange} onValueChange={setPriceRange}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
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
                <Select value={propertyType} onValueChange={setPropertyType}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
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
            </div>

            {/* Temizle Butonu */}
            <div className="mt-4 flex justify-end">
              <Button 
                onClick={clearFilters}
                variant="outline" 
                className="border-mvm-yellow text-mvm-yellow hover:bg-mvm-yellow hover:text-black"
              >
                Filtreleri Temizle
              </Button>
            </div>
          </div>
        </section>

        {/* Properties Grid */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {properties.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-mvm-yellow text-6xl mb-4">🏠</div>
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  Henüz ilan eklenmemiş
                </h3>
                <p className="text-gray-500">
                  Yakında burada ilanlarımızı görüntüleyebileceksiniz.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {properties.map((property) => {
                  const images = getPropertyImages(property);
                  const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
                  
                  return (
                    <Card 
                      key={property.id} 
                      className="bg-gray-900 border-gray-800 hover:border-mvm-yellow/50 transition-colors cursor-pointer group"
                      onClick={() => {
                        setSelectedProperty(property);
                        setCurrentImageIndex(0);
                      }}
                    >
                      <CardContent className="p-0">
                        {/* Property Image */}
                        <div className="relative h-48 overflow-hidden">
                          <img 
                            src={images[0] || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250"} 
                            alt={property.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-2 left-2">
                            <Badge className="bg-mvm-yellow text-black font-semibold">
                              {property.propertyType}
                            </Badge>
                          </div>
                          {images.length > 1 && (
                            <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
                              1/{images.length}
                            </div>
                          )}
                          {property.referenceNo && (
                            <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                              #{property.referenceNo}
                            </div>
                          )}
                        </div>

                        {/* Property Info */}
                        <div className="p-4">
                          <h3 className="font-semibold text-lg mb-2 text-white group-hover:text-mvm-yellow transition-colors">
                            {property.title}
                          </h3>
                          
                          <div className="flex items-center text-gray-400 mb-3">
                            <MapPin className="w-4 h-4 mr-1" />
                            <span className="text-sm">{property.location}</span>
                          </div>

                          <div className="flex items-center gap-4 mb-3 text-sm text-gray-300">
                            {property.brutArea && (
                              <div className="flex items-center">
                                <Square className="w-4 h-4 mr-1" />
                                <span>Brüt: {property.brutArea} m²</span>
                              </div>
                            )}
                            {property.netArea && (
                              <div className="flex items-center">
                                <Square className="w-4 h-4 mr-1" />
                                <span>Net: {property.netArea} m²</span>
                              </div>
                            )}
                          </div>

                          {(property.rooms || property.bathrooms) && (
                            <div className="flex items-center gap-4 mb-3 text-sm text-gray-300">
                              {property.rooms && (
                                <div className="flex items-center">
                                  <Bed className="w-4 h-4 mr-1" />
                                  <span>{property.rooms}</span>
                                </div>
                              )}
                              {property.bathrooms && (
                                <div className="flex items-center">
                                  <Bath className="w-4 h-4 mr-1" />
                                  <span>{property.bathrooms}</span>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex justify-between items-center">
                            <div className="text-mvm-yellow font-bold text-xl">
                              ₺ {property.price.toLocaleString('tr-TR')}
                            </div>
                            
                            {consultant && (
                              <div className="flex items-center">
                                <img 
                                  src={consultant.imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=40&h=40"} 
                                  alt={consultant.name}
                                  className="w-8 h-8 rounded-full border-2 border-mvm-yellow"
                                />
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
        </section>
      </main>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex h-full">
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
                <div className="flex justify-between items-start mb-4">
                  <div className="text-3xl font-bold text-black">
                    ₺ {selectedProperty.price.toLocaleString('tr-TR')}
                  </div>
                  <button 
                    onClick={() => setSelectedProperty(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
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
                    <div className="border-t pt-6">
                      <div className="flex items-center mb-4">
                        <img 
                          src={consultant.imageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"} 
                          alt={consultant.name}
                          className="w-16 h-16 rounded-full border-2 border-gray-200 mr-4"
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
                            className="flex items-center text-sm text-gray-600 hover:text-black transition-colors"
                          >
                            <Phone className="w-4 h-4 mr-2" />
                            {consultant.phone}
                          </a>
                        )}
                        {consultant.email && (
                          <a 
                            href={`mailto:${consultant.email}`}
                            className="flex items-center text-sm text-gray-600 hover:text-black transition-colors"
                          >
                            <Mail className="w-4 h-4 mr-2" />
                            {consultant.email}
                          </a>
                        )}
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