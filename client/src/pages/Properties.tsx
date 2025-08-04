import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Property, Consultant } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, MapPin, Square, Bath, Bed, Phone, Mail, Search, Filter, Grid, List, Eye, Heart, Star, Map } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LeafletPropertyMap from "@/components/LeafletPropertyMap";
import SEOHead from "@/components/SEOHead";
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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMap, setShowMap] = useState(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = viewMode === 'grid' ? 20 : 10;
  
  // Filtreleme state'leri
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("");
  const [priceRange, setPriceRange] = useState<string>("");
  const [propertyType, setPropertyType] = useState<string>("");
  const [propertyStatus, setPropertyStatus] = useState<string>("");

  // Öne çıkan ilanları al (aktif ve en fazla 5 adet)
  const featuredProperties = properties.filter(property => 
    property.status === 'active' && property.isFeatured
  ).slice(0, 5);

  // Filtrelenmiş properties - sadece aktif ilanları göster
  const filteredProperties = properties.filter(property => {
    // Sadece aktif ilanları göster
    if (property.status !== 'active') {
      return false;
    }

    // Search query filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = property.title.toLowerCase().includes(query);
      const matchesLocation = property.location.toLowerCase().includes(query);
      const matchesDescription = property.description?.toLowerCase().includes(query);
      if (!matchesTitle && !matchesLocation && !matchesDescription) {
        return false;
      }
    }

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

    // Property status filter
    if (propertyStatus && propertyStatus !== "all" && property.status !== propertyStatus) {
      return false;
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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'sold': return 'bg-red-100 text-red-800 border-red-200';
      case 'rented': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    const statuses: { [key: string]: string } = {
      active: "Aktif",
      sold: "Satıldı",
      rented: "Kiralandı", 
      pending: "Beklemede"
    };
    return statuses[status] || status;
  };

  if (propertiesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
        <Header />
        <div className="pt-24 flex items-center justify-center py-16">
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
    setPropertyStatus("");
    setSearchQuery("");
    setCurrentPage(1);
  };

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProperties = filteredProperties.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // SEO Data for Properties page
  const seoData = {
    title: "Konya Emlak İlanları - Satılık Ev, Daire, Arsa | MVM Gayrimenkul",
    description: "Konya'da satılık ev, daire, arsa ve ticari gayrimenkul ilanları. Meram, Selçuklu, Karatay bölgelerinde güvenilir emlak danışmanlığı. MVM Gayrimenkul ile hayalinizdeki evi bulun.",
    canonical: `${window.location.origin}/properties`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "MVM Gayrimenkul",
      "url": `${window.location.origin}`,
      "description": "Konya'da güvenilir emlak danışmanlığı hizmeti veren gayrimenkul ofisi",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Konya",
        "addressRegion": "Konya",
        "addressCountry": "TR"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+904448663",
        "contactType": "customer service",
        "availableLanguage": "tr"
      },
      "areaServed": "Konya",
      "knowsAbout": ["Emlak", "Gayrimenkul", "Satılık Ev", "Kiralık Daire", "Arsa"]
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800">
      <SEOHead
        title={seoData.title}
        description={seoData.description}
        canonical={seoData.canonical}
        structuredData={seoData.structuredData}
      />
      <Header />
      
      <main className="pt-20 sm:pt-24">
        {/* Hero Section */}
        <div className="relative py-6 sm:py-10 bg-gradient-to-r from-mvm-yellow to-yellow-400">
          <div className="absolute inset-0 bg-black bg-opacity-20"></div>
          <div className="relative max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
              Konya Emlak İlanları
            </h1>
            <p className="text-base sm:text-xl text-white text-opacity-80 max-w-2xl mx-auto">
              Konya'nın en kaliteli gayrimenkul portföyünü keşfedin
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-2 sm:px-4 py-6 sm:py-8">
          {/* Öne Çıkan İlanlar */}
          {featuredProperties.length > 0 && (
            <div className="mb-8 sm:mb-12">
              <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
                <Star className="w-6 h-6 sm:w-8 sm:h-8 text-mvm-yellow fill-current" />
                <h2 className="text-xl sm:text-3xl font-bold text-white">Öne Çıkan İlanlar</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
                {featuredProperties.map(property => {
                  const images = getPropertyImages(property);
                  const currentImage = getCurrentCardImage(property.id, images);
                  const consultant = consultants.find(c => c.id === property.consultantId);
                  
                  return (
                    <Card 
                      key={property.id} 
                      className="group cursor-pointer overflow-hidden bg-white hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-mvm-yellow"
                      onClick={() => setLocation(`/property/${property.id}`)}
                    >
                      <div className="relative h-40 sm:h-48 overflow-hidden">
                        {currentImage ? (
                          <img 
                            src={currentImage} 
                            alt={property.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xs sm:text-sm">Görsel Yok</span>
                          </div>
                        )}
                        
                        {/* Öne Çıkan Badge */}
                        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-mvm-yellow text-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span className="hidden sm:inline">ÖNE ÇIKAN</span>
                          <span className="sm:hidden">★</span>
                        </div>
                        
                        {/* Image Navigation */}
                        {images.length > 1 && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute left-1 sm:left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-0.5 sm:p-1 w-6 h-6 sm:w-8 sm:h-8"
                              onClick={(e) => prevCardImage(property.id, images, e)}
                            >
                              <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="absolute right-1 sm:right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-0.5 sm:p-1 w-6 h-6 sm:w-8 sm:h-8"
                              onClick={(e) => nextCardImage(property.id, images, e)}
                            >
                              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                            </Button>
                          </>
                        )}
                        
                        {/* Image Counter */}
                        {images.length > 1 && (
                          <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 bg-black bg-opacity-75 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-xs">
                            {(cardImageIndexes[property.id] || 0) + 1} / {images.length}
                          </div>
                        )}
                      </div>
                      
                      <CardContent className="p-3 sm:p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-bold text-sm sm:text-lg text-gray-900 group-hover:text-mvm-yellow transition-colors line-clamp-2">
                            {property.title}
                          </h3>
                        </div>
                        
                        <div className="flex items-center gap-1 text-gray-600 mb-2 sm:mb-3">
                          <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                          <span className="text-xs sm:text-sm truncate">{property.location}</span>
                        </div>
                        
                        <div className="flex justify-between items-center mb-2 sm:mb-3">
                          <div className="text-lg sm:text-2xl font-bold text-mvm-yellow">
                            {formatPrice(property.price)}
                          </div>
                        </div>
                        
                        <div className="flex gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3">
                          <div className="flex items-center gap-1">
                            <Square className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span>{property.brutArea}m²</span>
                          </div>
                          {property.rooms && (
                            <div className="flex items-center gap-1">
                              <Bed className="w-3 h-3 sm:w-4 sm:h-4" />
                              <span>{property.rooms}</span>
                            </div>
                          )}
                          {property.bathrooms && (
                            <div className="flex items-center gap-1">
                              <Bath className="w-3 h-3 sm:w-4 sm:h-4" />
                              <span>{property.bathrooms}</span>
                            </div>
                          )}
                        </div>
                        
                        {consultant && (
                          <div className="flex items-center gap-2 p-1.5 sm:p-2 bg-gray-50 rounded-lg">
                            {consultant.imageUrl && (
                              <img 
                                src={consultant.imageUrl}
                                alt={consultant.name}
                                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover"
                              />
                            )}
                            <div className="text-xs">
                              <p className="font-medium text-gray-900 truncate">{consultant.name}</p>
                              <p className="text-gray-500 truncate">{consultant.title}</p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="bg-white rounded-2xl p-6 shadow-2xl mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Search Bar */}
              <div className="lg:col-span-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    placeholder="İlan ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* City Filter */}
              <div className="lg:col-span-2">
                <Select value={selectedCity || ""} onValueChange={handleCityChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Şehir">
                      {selectedCity && selectedCity !== "all" ? selectedCity : "Şehir"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Şehirler</SelectItem>
                    {getAllCities().map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* District Filter */}
              <div className="lg:col-span-2">
                <Select 
                  value={selectedDistrict || ""} 
                  onValueChange={handleDistrictChange}
                  disabled={!selectedCity || selectedCity === "all"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="İlçe">
                      {selectedDistrict && selectedDistrict !== "all" ? selectedDistrict : "İlçe"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm İlçeler</SelectItem>
                    {selectedCity && selectedCity !== "all" && getDistrictsOfCity(selectedCity).map((district) => (
                      <SelectItem key={district} value={district}>{district}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Property Type Filter */}
              <div className="lg:col-span-2">
                <Select value={propertyType || ""} onValueChange={setPropertyType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tip">
                      {propertyType && propertyType !== "all" ? 
                        (propertyType === "daire" ? "Daire" :
                         propertyType === "mustakil-ev" ? "Müstakil Ev" :
                         propertyType === "villa" ? "Villa" :
                         propertyType === "dublex" ? "Dublex" :
                         propertyType === "rezidans" ? "Rezidans" :
                         propertyType === "apart" ? "Apart" :
                         propertyType === "ciftlik-evi" ? "Çiftlik Evi" :
                         propertyType === "kosk" ? "Köşk" :
                         propertyType === "yazlik" ? "Yazlık" :
                         propertyType === "ofis" ? "Ofis" :
                         propertyType === "arsa" ? "Arsa" :
                         propertyType === "isyeri" ? "İşyeri" : "Tip") : "Tip"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Tipler</SelectItem>
                    <SelectItem value="daire">Daire</SelectItem>
                    <SelectItem value="mustakil-ev">Müstakil Ev</SelectItem>
                    <SelectItem value="villa">Villa</SelectItem>
                    <SelectItem value="dublex">Dublex</SelectItem>
                    <SelectItem value="rezidans">Rezidans</SelectItem>
                    <SelectItem value="apart">Apart</SelectItem>
                    <SelectItem value="ciftlik-evi">Çiftlik Evi</SelectItem>
                    <SelectItem value="kosk">Köşk</SelectItem>
                    <SelectItem value="yazlik">Yazlık</SelectItem>
                    <SelectItem value="ofis">Ofis</SelectItem>
                    <SelectItem value="isyeri">İşyeri</SelectItem>
                    <SelectItem value="arsa">Arsa</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range Filter */}
              <div className="lg:col-span-2">
                <Select value={priceRange || ""} onValueChange={setPriceRange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Fiyat">
                      {priceRange && priceRange !== "all" ? 
                        (priceRange === "0-500000" ? "500K'ya kadar" :
                         priceRange === "500000-1000000" ? "500K - 1M" :
                         priceRange === "1000000-2000000" ? "1M - 2M" :
                         priceRange === "2000000-5000000" ? "2M - 5M" :
                         priceRange === "5000000+" ? "5M üzeri" : "Fiyat") : "Fiyat"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Fiyatlar</SelectItem>
                    <SelectItem value="0-500000">500K'ya kadar</SelectItem>
                    <SelectItem value="500000-1000000">500K - 1M</SelectItem>
                    <SelectItem value="1000000-2000000">1M - 2M</SelectItem>
                    <SelectItem value="2000000-5000000">2M - 5M</SelectItem>
                    <SelectItem value="5000000+">5M üzeri</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Clear Filters */}
              <div className="lg:col-span-1">
                <Button 
                  onClick={clearFilters}
                  variant="outline"
                  className="w-full"
                  title="Filtreleri Temizle"
                >
                  <Filter className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Results Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {filteredProperties.length} İlan Bulundu
              </h2>
              <p className="text-gray-400">
                {searchQuery && `"${searchQuery}" için sonuçlar • `}
                {totalPages > 1 && `Sayfa ${currentPage} / ${totalPages}`}
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setViewMode('grid');
                  setCurrentPage(1);
                }}
                className={viewMode === 'grid' ? 'bg-mvm-yellow text-black' : ''}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setViewMode('list');
                  setCurrentPage(1);
                }}
                className={viewMode === 'list' ? 'bg-mvm-yellow text-black' : ''}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Properties Grid/List */}
          {filteredProperties.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl mb-6">🏠</div>
              <h3 className="text-2xl font-bold text-white mb-4">
                {properties.length === 0 ? "Henüz ilan eklenmemiş" : "Arama kriterlerinize uygun ilan bulunamadı"}
              </h3>
              <p className="text-gray-400 mb-6">
                {properties.length === 0 ? "Yakında burada ilanlarımızı görüntüleyebileceksiniz." : "Filtreleri değiştirerek tekrar deneyebilirsiniz."}
              </p>
              {searchQuery || selectedCity || propertyType || priceRange ? (
                <Button onClick={clearFilters} className="bg-mvm-yellow text-black hover:bg-yellow-300">
                  Filtreleri Temizle
                </Button>
              ) : null}
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 
              "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4" : 
              "space-y-4"
            }>
              {paginatedProperties.map((property) => {
                const images = getPropertyImages(property);
                const consultant = property.consultantId ? getConsultant(property.consultantId) : null;
                
                return (
                  <Card 
                    key={property.id} 
                    className="bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group overflow-hidden border-0"
                    onClick={() => setLocation(`/property/${property.id}`)}
                  >
                    <div className="relative">
                      {/* Property Image */}
                      <div className="relative h-48 overflow-hidden">
                        <img 
                          src={getCurrentCardImage(property.id, images) || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80"} 
                          alt={property.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        
                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                        
                        {/* Status Badge */}
                        <div className="absolute top-2 left-2">
                          <Badge className={`${getStatusColor(property.status)} border font-medium text-xs`}>
                            {getStatusText(property.status)}
                          </Badge>
                        </div>

                        {/* Price */}
                        <div className="absolute bottom-2 left-2">
                          <div className="bg-black/80 backdrop-blur-sm rounded px-2 py-1">
                            <span className="text-sm font-bold text-white">
                              {formatPrice(property.price)}
                            </span>
                          </div>
                        </div>

                        {/* Image Navigation */}
                        {images.length > 1 && (
                          <div className="absolute bottom-2 right-2 flex space-x-1">
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-6 h-6 p-0 bg-white/20 backdrop-blur-sm border-0 hover:bg-white/30"
                              onClick={(e) => prevCardImage(property.id, images, e)}
                            >
                              <ChevronLeft className="w-3 h-3 text-white" />
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-6 h-6 p-0 bg-white/20 backdrop-blur-sm border-0 hover:bg-white/30"
                              onClick={(e) => nextCardImage(property.id, images, e)}
                            >
                              <ChevronRight className="w-3 h-3 text-white" />
                            </Button>
                          </div>
                        )}

                        {/* Image Indicator */}
                        {images.length > 1 && (
                          <div className="absolute top-1/2 right-2 transform -translate-y-1/2">
                            <div className="bg-black/60 backdrop-blur-sm rounded-full px-1.5 py-0.5">
                              <span className="text-white text-xs font-medium">
                                {(cardImageIndexes[property.id] || 0) + 1}/{images.length}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <CardContent className="p-3">
                        <div className="space-y-2">
                          {/* Title and Location */}
                          <div>
                            <h3 className="text-sm font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-mvm-yellow transition-colors leading-tight">
                              {property.title}
                            </h3>
                            <div className="flex items-center text-gray-600">
                              <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                              <span className="text-xs truncate">{property.location}</span>
                            </div>
                          </div>

                          {/* Property Details */}
                          <div className="flex items-center justify-between text-gray-600 text-xs">
                            <div className="flex items-center">
                              <Square className="w-3 h-3 mr-1" />
                              <span>{property.brutArea}m²</span>
                            </div>
                            {property.rooms && (
                              <div className="flex items-center">
                                <Bed className="w-3 h-3 mr-1" />
                                <span>{property.rooms}</span>
                              </div>
                            )}
                            {property.bathrooms && (
                              <div className="flex items-center">
                                <Bath className="w-3 h-3 mr-1" />
                                <span>{property.bathrooms}</span>
                              </div>
                            )}
                          </div>

                          {/* Consultant Info */}
                          {consultant && (
                            <div className="flex items-center pt-2 border-t border-gray-100">
                              <div className="flex items-center space-x-2">
                                {consultant.imageUrl && (
                                  <img 
                                    src={consultant.imageUrl} 
                                    alt={consultant.name}
                                    className="w-5 h-5 rounded-full object-cover"
                                  />
                                )}
                                <div>
                                  <p className="text-xs font-medium text-gray-900">{consultant.name}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Action Button */}
                          <div className="pt-2">
                            <Button 
                              size="sm" 
                              className="w-full bg-mvm-yellow text-black hover:bg-yellow-300 text-xs h-7"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLocation(`/property/${property.id}`);
                              }}
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              Detaylar
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <div className="bg-white rounded-lg p-4 shadow-lg">
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-8"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  
                  {/* Page Numbers */}
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => goToPage(pageNum)}
                          className={`h-8 w-8 p-0 ${
                            currentPage === pageNum ? 'bg-mvm-yellow text-black' : ''
                          }`}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-8"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="text-center mt-2">
                  <span className="text-sm text-gray-600">
                    {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredProperties.length)} / {filteredProperties.length} ilan
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* İlan Konumları Haritası */}
      <div className="bg-gradient-to-br from-gray-900 via-black to-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              <span className="text-mvm-yellow">İlan</span> Konumları
            </h2>
            <p className="text-xl text-gray-300">
              Tüm ilanlarımızın konumlarını harita üzerinde görüntüleyin
            </p>
          </div>
          
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
            <LeafletPropertyMap 
              properties={filteredProperties}
              isFullscreen={false}
              onToggleFullscreen={() => {}}
            />
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}