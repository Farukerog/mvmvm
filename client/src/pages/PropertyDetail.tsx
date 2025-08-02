import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Ruler, Building, Phone, Mail, MessageCircle, Calendar, Eye, Heart, Camera, ChevronLeft, ChevronRight, Thermometer, ChefHat, Home, ArrowUpDown, Car, Hash } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/Header";
import LeafletPropertyMap from "@/components/LeafletPropertyMap";
import type { Property, Consultant } from "@shared/schema";

export default function PropertyDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [galleryCurrentIndex, setGalleryCurrentIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ["/api/properties", id],
  });

  const { data: consultant } = useQuery<Consultant>({
    queryKey: ["/api/consultants", property?.consultantId],
    enabled: !!property?.consultantId,
  });

  const { data: allProperties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  // Otomatik ana fotoğraf kaydırma
  useEffect(() => {
    if (property?.images && property.images.length > 1) {
      const interval = setInterval(() => {
        setSelectedImageIndex(prev => 
          prev === (property.images?.length || 1) - 1 ? 0 : prev + 1
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [property?.images]);

  // Galeri kaydırma - seçili fotoğrafı takip etsin
  useEffect(() => {
    setGalleryCurrentIndex(selectedImageIndex);
  }, [selectedImageIndex]);

  // Scroll eventi ile danışman kartı dinamik değişimi
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 100); // 100px scroll sonrası sticky mode
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Benzer ilanlar (aynı şehir/bölge)
  const similarProperties = allProperties
    .filter(p => p.id !== property?.id && p.location.includes(property?.location.split(',')[0] || ''))
    .slice(0, 3);

  if (isLoading) {
    return (
      <div 
        className="min-h-screen"
        style={{
          backgroundImage: `url("@assets/dccb62a3-83f1-4e54-a76a-b45bfeb0b067_1753974835663.jpg")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed"
        }}
      >
        <Header />
        <div className="pt-1 p-8">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-96 bg-gray-300 rounded-lg mb-6"></div>
              <div className="h-8 bg-gray-300 rounded mb-4"></div>
              <div className="h-4 bg-gray-300 rounded mb-2"></div>
              <div className="h-4 bg-gray-300 rounded mb-2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div 
        className="min-h-screen"
        style={{
          backgroundImage: `url("@assets/dccb62a3-83f1-4e54-a76a-b45bfeb0b067_1753974835663.jpg")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed"
        }}
      >
        <Header />
        <div className="pt-1 p-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-white mb-4">İlan bulunamadı</h1>
            <Button onClick={() => setLocation("/properties")} className="bg-mvm-yellow text-black hover:bg-yellow-400">
              <ArrowLeft className="w-4 h-4 mr-2" />
              İlanlara Dön
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const images = property.images || [];
  const currentImage = images[selectedImageIndex];

  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url("@assets/dccb62a3-83f1-4e54-a76a-b45bfeb0b067_1753974835663.jpg")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed"
      }}
    >
      <Header />
      
      <main className="pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-4">
          {/* Geri Dön Butonu */}
          <div className="mb-6">
            <Button 
              onClick={() => setLocation("/properties")} 
              className="bg-mvm-yellow text-black hover:bg-yellow-500 font-semibold border-0 shadow-lg"
              style={{ backgroundColor: '#ead825', color: '#000000' }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              İlanlara Dön
            </Button>
          </div>

          {/* Yeni Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Sol Taraf - Sadece Fotoğraflar */}
            <div className="space-y-6">
              {/* Ana Fotoğraf */}
              <div className="relative">
                <div 
                  className="w-full h-96 bg-gray-200 rounded-lg overflow-hidden cursor-pointer group"
                  onClick={() => setShowImageModal(true)}
                >
                  {currentImage ? (
                    <img 
                      src={currentImage} 
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Camera className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
                
                {/* Fotoğraf Sayısı */}
                {images.length > 0 && (
                  <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                    <Camera className="w-4 h-4 inline mr-1" />
                    {images.length}
                  </div>
                )}
              </div>

              {/* Otomatik Kayan Küçük Galeri */}
              {images.length > 1 && (
                <div className="relative">
                  <div className="flex gap-2 overflow-hidden">
                    <div 
                      className="flex gap-2 transition-transform duration-500 ease-in-out"
                      style={{
                        transform: `translateX(-${galleryCurrentIndex * 72}px)` // 64px + 8px gap
                      }}
                    >
                      {images.map((image, index) => (
                        <div
                          key={index}
                          className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${
                            selectedImageIndex === index ? 'border-mvm-yellow' : 'border-transparent'
                          }`}
                          onClick={() => setSelectedImageIndex(index)}
                        >
                          <img 
                            src={image} 
                            alt={`${property.title} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Manuel kontrol butonları */}
                  <button
                    onClick={() => setGalleryCurrentIndex(prev => 
                      prev === 0 ? images.length - 1 : prev - 1
                    )}
                    className="absolute left-0 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1 rounded-full"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setGalleryCurrentIndex(prev => 
                      prev === images.length - 1 ? 0 : prev + 1
                    )}
                    className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1 rounded-full"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Tab Sistemi - Galeri Altında */}
              <div className="mt-4">
                <Tabs defaultValue="details" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="details" className="bg-mvm-yellow data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">İlan Detayları</TabsTrigger>
                    <TabsTrigger value="location" className="bg-mvm-yellow data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">Konum ve Sokak Görünümü</TabsTrigger>
                    <TabsTrigger value="index" className="bg-mvm-yellow data-[state=active]:bg-mvm-yellow data-[state=active]:text-black">Emlak Endeksi</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="details" className="mt-4">
                    {property.description && (
                      <Card className="bg-white">
                        <CardContent className="p-6">
                          <h3 className="text-xl font-semibold mb-4">Açıklama</h3>
                          <div 
                            className="text-gray-700 leading-relaxed prose prose-lg max-w-none"
                            dangerouslySetInnerHTML={{ __html: property.description }}
                          />
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="location" className="mt-4">
                    <Card className="bg-white">
                      <CardContent className="p-6">
                        <h3 className="text-xl font-semibold mb-4">Konum ve Sokak Görünümü</h3>
                        {property.latitude && property.longitude ? (
                          <div className="space-y-4">
                            <LeafletPropertyMap
                              properties={[property]}
                              selectedProperty={property}
                              zoom={16}
                              height="400px"
                            />
                            <div className="text-sm text-gray-600">
                              <MapPin className="w-4 h-4 inline mr-1" />
                              {property.location}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-500 py-8">
                            <MapPin className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                            <p>Bu ilan için konum bilgisi bulunmamaktadır.</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="index" className="mt-4">
                    <Card className="bg-white">
                      <CardContent className="p-6">
                        <h3 className="text-xl font-semibold mb-4">Emlak Endeksi</h3>
                        <div className="text-center text-gray-500 py-8">
                          <Building className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                          <p>Emlak endeksi bilgileri yakında eklenecektir.</p>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            </div>

            {/* Sağ Taraf - İlan Bilgileri ve Danışman Alt Alta */}
            <div className="space-y-6">
              {/* İlan Bilgileri */}
              <Card className="bg-white h-[600px] overflow-y-auto">
                <CardContent className="p-6">
                  <h1 className="text-xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center text-gray-600 mb-4">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{property.location}</span>
                  </div>
                  
                  <div className="text-2xl font-bold text-mvm-yellow mb-4">
                    {property.price.toLocaleString('tr-TR')} ₺
                  </div>
                  
                  <Badge variant="secondary" className="mb-4">
                    {property.propertyType}
                  </Badge>

                  {/* İlan Özellikleri */}
                  <div className="space-y-3 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">İlan Özellikleri</h3>
                    
                    {/* Temel Bilgiler */}
                    <div className="grid grid-cols-2 gap-2">
                      {property.roomConfiguration && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{property.roomConfiguration}</span>
                        </div>
                      )}
                      {property.netArea && (
                        <div className="flex items-center gap-2">
                          <Ruler className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{property.netArea} m² (Net)</span>
                        </div>
                      )}
                      {property.brutArea && (
                        <div className="flex items-center gap-2">
                          <Ruler className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{property.brutArea} m² (Brüt)</span>
                        </div>
                      )}
                      {property.bathrooms && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">{property.bathrooms} Banyo</span>
                        </div>
                      )}
                    </div>

                    {/* Bina Bilgileri */}
                    <div className="grid grid-cols-2 gap-2">
                      {property.buildingAge && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Bina Yaşı: {property.buildingAge}</span>
                        </div>
                      )}
                      {property.floor && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Kat: {property.floor}</span>
                        </div>
                      )}
                      {property.totalFloors && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Toplam Kat: {property.totalFloors}</span>
                        </div>
                      )}
                      {property.heating && (
                        <div className="flex items-center gap-2">
                          <Thermometer className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Isıtma: {property.heating}</span>
                        </div>
                      )}
                    </div>

                    {/* Özellikler */}
                    <div className="grid grid-cols-2 gap-2">
                      {property.kitchen && (
                        <div className="flex items-center gap-2">
                          <ChefHat className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Mutfak: {property.kitchen}</span>
                        </div>
                      )}
                      {property.balcony && (
                        <div className="flex items-center gap-2">
                          <Home className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Balkon: {property.balcony}</span>
                        </div>
                      )}
                      {property.elevator && (
                        <div className="flex items-center gap-2">
                          <ArrowUpDown className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Asansör: {property.elevator}</span>
                        </div>
                      )}
                      {property.parking && (
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Otopark: {property.parking}</span>
                        </div>
                      )}
                    </div>

                    {/* Referans No */}
                    {property.referenceNo && (
                      <div className="pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <Hash className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-700">Referans No: {property.referenceNo}</span>
                        </div>
                      </div>
                    )}

                    {/* İstatistikler */}
                    <div className="pt-3 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4 text-gray-500" />
                          <span className="text-xs text-gray-600">245 görüntüleme</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-gray-500" />
                          <span className="text-xs text-gray-600">12 beğeni</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Danışman Bilgileri - Dinamik Sticky Tasarım */}
              <div className={`transition-all duration-300 ${isScrolled ? 'fixed top-20 right-4 z-40 w-96' : 'sticky top-20 z-10'}`}>
                <div className={`${isScrolled ? '' : ''}`}>
                <Card className={`${isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-lg border border-gray-200' : 'bg-white shadow-lg'}`}>
                  <CardContent className={`transition-all duration-300 ${isScrolled ? 'p-3' : 'p-6'}`}>
                    {consultant ? (
                      <div className={`transition-all duration-500 ${isScrolled ? 'flex items-center gap-4' : 'space-y-4'}`}>
                        {/* Danışman Fotoğrafı */}
                        <div className={`rounded-full overflow-hidden bg-gray-100 flex-shrink-0 transition-all duration-500 ${
                          isScrolled ? 'w-16 h-16' : 'w-24 h-24 mx-auto'
                        }`}>
                          {consultant.imageUrl ? (
                            <img 
                              src={consultant.imageUrl} 
                              alt={consultant.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-mvm-yellow">
                              <span className={`text-black font-bold transition-all duration-500 ${
                                isScrolled ? 'text-lg' : 'text-2xl'
                              }`}>
                                {consultant.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {/* Danışman Bilgileri */}
                        <div className={`transition-all duration-500 ${isScrolled ? 'flex-1 min-w-0' : 'text-center'}`}>
                          <div className={`transition-all duration-500 ${isScrolled ? 'flex items-start justify-between' : 'space-y-3'}`}>
                            <div className={`transition-all duration-500 ${isScrolled ? 'flex-1 min-w-0' : ''}`}>
                              <h4 className={`font-bold text-gray-900 transition-all duration-500 ${
                                isScrolled ? 'text-lg' : 'text-xl mb-2'
                              }`}>
                                {consultant.name}
                              </h4>
                              <p className={`text-gray-600 transition-all duration-500 ${
                                isScrolled ? 'text-sm mb-1' : 'text-base mb-3'
                              }`}>
                                {consultant.title}
                              </p>
                              {consultant.bio && !isScrolled && (
                                <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                                  {consultant.bio}
                                </p>
                              )}
                            </div>
                            
                            {/* İletişim Butonları */}
                            <div className={`transition-all duration-500 ${
                              isScrolled ? 'flex gap-2 ml-4' : 'space-y-3'
                            }`}>
                              {consultant.phone && (
                                <a 
                                  href={`tel:${consultant.phone}`}
                                  className={`transition-all duration-500 ${
                                    isScrolled 
                                      ? 'flex items-center justify-center w-10 h-10 rounded-full bg-green-100 hover:bg-green-200' 
                                      : 'flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100'
                                  }`}
                                  title="Telefon"
                                >
                                  <Phone className="w-5 h-5 text-green-600" />
                                  {!isScrolled && <span className="text-green-700 font-medium">Ara</span>}
                                </a>
                              )}

                              {consultant.email && (
                                <a 
                                  href={`mailto:${consultant.email}`}
                                  className={`transition-all duration-500 ${
                                    isScrolled 
                                      ? 'flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 hover:bg-blue-200' 
                                      : 'flex items-center gap-3 p-3 rounded-lg bg-blue-50 hover:bg-blue-100'
                                  }`}
                                  title="E-posta"
                                >
                                  <Mail className="w-5 h-5 text-blue-600" />
                                  {!isScrolled && <span className="text-blue-700 font-medium">E-posta Gönder</span>}
                                </a>
                              )}

                              {consultant.phone && (
                                <a 
                                  href={`https://wa.me/90${consultant.phone.replace(/\D/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`transition-all duration-500 ${
                                    isScrolled 
                                      ? 'flex items-center justify-center w-10 h-10 rounded-full bg-green-100 hover:bg-green-200' 
                                      : 'flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100'
                                  }`}
                                  title="WhatsApp"
                                >
                                  <MessageCircle className="w-5 h-5 text-green-600" />
                                  {!isScrolled && <span className="text-green-700 font-medium">WhatsApp</span>}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className={`transition-all duration-500 ${isScrolled ? 'flex items-center gap-4' : 'space-y-4'}`}>
                        {/* MVM Logo */}
                        <div className={`bg-mvm-yellow rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                          isScrolled ? 'w-16 h-16' : 'w-24 h-24 mx-auto'
                        }`}>
                          <span className={`text-black font-bold transition-all duration-500 ${
                            isScrolled ? 'text-lg' : 'text-2xl'
                          }`}>MVM</span>
                        </div>
                        
                        {/* MVM Bilgileri */}
                        <div className={`transition-all duration-500 ${isScrolled ? 'flex-1 min-w-0' : 'text-center'}`}>
                          <div className={`transition-all duration-500 ${isScrolled ? 'flex items-start justify-between' : 'space-y-3'}`}>
                            <div className={`transition-all duration-500 ${isScrolled ? 'flex-1 min-w-0' : ''}`}>
                              <h4 className={`font-bold text-gray-900 transition-all duration-500 ${
                                isScrolled ? 'text-lg' : 'text-xl mb-2'
                              }`}>
                                MVM Gayrimenkul
                              </h4>
                              <p className={`text-gray-600 transition-all duration-500 ${
                                isScrolled ? 'text-sm mb-1' : 'text-base mb-3'
                              }`}>
                                Emlak Danışmanı
                              </p>
                              {!isScrolled && (
                                <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                                  Konya'nın en güvenilir gayrimenkul firması. 15 yıllık deneyimimizle sizlere hizmet veriyoruz.
                                </p>
                              )}
                            </div>
                            
                            {/* İletişim Butonları */}
                            <div className={`transition-all duration-500 ${
                              isScrolled ? 'flex gap-2 ml-4' : 'space-y-3'
                            }`}>
                              <a 
                                href="tel:+904448663"
                                className={`transition-all duration-500 ${
                                  isScrolled 
                                    ? 'flex items-center justify-center w-10 h-10 rounded-full bg-green-100 hover:bg-green-200' 
                                    : 'flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100'
                                }`}
                                title="Telefon"
                              >
                                <Phone className="w-5 h-5 text-green-600" />
                                {!isScrolled && <span className="text-green-700 font-medium">444 86 63</span>}
                              </a>

                              <a 
                                href="mailto:info@mvmgayrimenkul.com"
                                className={`transition-all duration-500 ${
                                  isScrolled 
                                    ? 'flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 hover:bg-blue-200' 
                                    : 'flex items-center gap-3 p-3 rounded-lg bg-blue-50 hover:bg-blue-100'
                                }`}
                                title="E-posta"
                              >
                                <Mail className="w-5 h-5 text-blue-600" />
                                {!isScrolled && <span className="text-blue-700 font-medium">E-posta Gönder</span>}
                              </a>

                              <a 
                                href="https://wa.me/904448663"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`transition-all duration-500 ${
                                  isScrolled 
                                    ? 'flex items-center justify-center w-10 h-10 rounded-full bg-green-100 hover:bg-green-200' 
                                    : 'flex items-center gap-3 p-3 rounded-lg bg-green-50 hover:bg-green-100'
                                }`}
                                title="WhatsApp"
                              >
                                <MessageCircle className="w-5 h-5 text-green-600" />
                                {!isScrolled && <span className="text-green-700 font-medium">WhatsApp</span>}
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* İlan Tarihi - Sadece scroll edilmediğinde göster */}
                    {!isScrolled && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                          <Calendar className="w-4 h-4" />
                          <span>İlan Tarihi: {property.createdAt ? new Date(property.createdAt).toLocaleDateString('tr-TR') : 'Belirtilmemiş'}</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
                </div>

                {/* Konum Haritası - Danışman Kartının Altında */}
                <Card className="bg-white">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-4">🗺️ Konum Haritası</h3>
                    {property.latitude && property.longitude ? (
                      <div className="space-y-4">
                        <div className="h-80 rounded-lg overflow-hidden">
                          <LeafletPropertyMap 
                            properties={[property]}
                            selectedProperty={property}
                            zoom={16}
                            isFullscreen={false}
                          />
                        </div>
                        <div className="flex items-center text-gray-600">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span className="text-sm">{property.location}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        <MapPin className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p>Bu ilan için konum bilgisi bulunmamaktadır.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Alt Bölüm - Benzer İlanlar */}
          <div className="mt-12">
            <div>

              {/* Benzer İlanlar */}
              {similarProperties.length > 0 && (
                <Card className="bg-white">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold mb-4">Yakın Çevredeki İlanlar</h3>
                    <div className="space-y-3">
                      {similarProperties.map((similar) => (
                        <div 
                          key={similar.id}
                          onClick={() => setLocation(`/property/${similar.id}`)}
                          className="flex gap-3 p-3 border border-gray-200 rounded-lg hover:border-mvm-yellow cursor-pointer transition-colors"
                        >
                          <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                            {similar.images?.[0] || similar.imageUrl ? (
                              <img 
                                src={similar.images?.[0] || similar.imageUrl || ''} 
                                alt={similar.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Camera className="w-6 h-6 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-gray-900 truncate">{similar.title}</h4>
                            <p className="text-xs text-gray-600 truncate">{similar.location}</p>
                            <p className="text-sm font-semibold text-mvm-yellow mt-1">
                              {similar.price.toLocaleString('tr-TR')} ₺
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Fotoğraf Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl w-full h-[80vh] p-0">
          <div className="relative w-full h-full">
            {currentImage ? (
              <img 
                src={currentImage} 
                alt={property.title}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <Camera className="w-16 h-16 text-gray-400" />
              </div>
            )}
            
            {/* Navigation */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setSelectedImageIndex(prev => prev > 0 ? prev - 1 : images.length - 1)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() => setSelectedImageIndex(prev => prev < images.length - 1 ? prev + 1 : 0)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70"
                >
                  <ArrowLeft className="w-6 h-6 rotate-180" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}