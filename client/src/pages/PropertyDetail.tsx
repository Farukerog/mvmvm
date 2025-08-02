import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  MapPin,
  Ruler,
  Building,
  Phone,
  Mail,
  MessageCircle,
  Calendar,
  Eye,
  Heart,
  Camera,
  ChevronLeft,
  ChevronRight,
  Thermometer,
  ChefHat,
  Home,
  ArrowUpDown,
  Car,
  Hash,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/Header";
import LeafletPropertyMap from "@/components/LeafletPropertyMap";
import type { Property, Consultant } from "@shared/schema";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function PropertyDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Scroll event listener for sticky consultant card
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 200);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const [galleryCurrentIndex, setGalleryCurrentIndex] = useState(0);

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

  const [activeTab, setActiveTab] = useState("details");

  // Property detail map effect - harita sekmesi aktif olduğunda çalışır
  useEffect(() => {
    if (
      !property?.latitude ||
      !property?.longitude ||
      !allProperties.length ||
      activeTab !== "map"
    )
      return;

    const mapId = `property-detail-map-${property.id}`;

    // Harita elementini kontrol et
    const checkMapElement = () => {
      const mapElement = document.getElementById(mapId);
      if (!mapElement) return false;

      // Eğer harita zaten varsa, temizle
      mapElement.innerHTML = "";

      try {
        // Create map
        const map = L.map(mapElement, {
          scrollWheelZoom: true,
          dragging: true,
          zoomControl: true,
        }).setView(
          [parseFloat(property.latitude), parseFloat(property.longitude)],
          14,
        );

        // Add tile layer
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
        }).addTo(map);

        // Calculate nearby properties (within 5km)
        const currentLat = parseFloat(property.latitude);
        const currentLng = parseFloat(property.longitude);

        const calculateDistance = (
          lat1: number,
          lng1: number,
          lat2: number,
          lng2: number,
        ) => {
          const R = 6371; // km
          const dLat = ((lat2 - lat1) * Math.PI) / 180;
          const dLng = ((lng2 - lng1) * Math.PI) / 180;
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) *
              Math.cos((lat2 * Math.PI) / 180) *
              Math.sin(dLng / 2) *
              Math.sin(dLng / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          return R * c;
        };

        const nearbyProperties = allProperties.filter((p) => {
          if (!p.latitude || !p.longitude || p.id === property.id) return false;
          const distance = calculateDistance(
            currentLat,
            currentLng,
            parseFloat(p.latitude),
            parseFloat(p.longitude),
          );
          return distance <= 5; // 5km içinde
        });

        // Create main property icon (large)
        const mainPropertyIcon = L.divIcon({
          html: `<div style="background-color: #FFD700; color: black; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: bold; border: 3px solid white; box-shadow: 0 3px 6px rgba(0,0,0,0.4);">🏠</div>`,
          className: "main-property-icon",
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

        // Add main property marker
        L.marker([currentLat, currentLng], { icon: mainPropertyIcon })
          .addTo(map)
          .bindPopup(
            `
            <div style="text-align: center; min-width: 200px;">
              <strong style="color: #FFD700;">📍 Bu İlan</strong><br/>
              <strong>${property.title}</strong><br/>
              <span style="color: #2563eb; font-weight: bold; font-size: 16px;">${property.price.toLocaleString("tr-TR")} ₺</span><br/>
              <small style="color: #666;">${property.location}</small>
            </div>
          `,
          )
          .openPopup();

        // Create nearby property icons (small)
        const nearbyPropertyIcon = L.divIcon({
          html: `<div style="background-color: #ef4444; color: white; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">•</div>`,
          className: "nearby-property-icon",
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        // Add nearby property markers
        nearbyProperties.forEach((nearbyProp) => {
          if (nearbyProp.latitude && nearbyProp.longitude) {
            L.marker(
              [
                parseFloat(nearbyProp.latitude),
                parseFloat(nearbyProp.longitude),
              ],
              { icon: nearbyPropertyIcon },
            ).addTo(map).bindPopup(`
                <div style="text-align: center; min-width: 180px;">
                  <strong>🏘️ Yakındaki İlan</strong><br/>
                  <strong style="font-size: 14px;">${nearbyProp.title}</strong><br/>
                  <span style="color: #ef4444; font-weight: bold;">${nearbyProp.price.toLocaleString("tr-TR")} ₺</span><br/>
                  <small style="color: #666;">${nearbyProp.location}</small><br/>
                  <a href="/property/${nearbyProp.id}" style="color: #2563eb; text-decoration: underline; font-size: 12px;">İlana Git →</a>
                </div>
              `);
          }
        });

        // Force map resize after creation
        setTimeout(() => {
          map.invalidateSize();
        }, 200);

        // Store map reference for cleanup
        (window as any)[`map_${property.id}`] = map;

        return true;
      } catch (error) {
        console.error("Map creation error:", error);
        return false;
      }
    };

    // Try to create map with retries
    const timeoutId = setTimeout(() => {
      let attempts = 0;
      const maxAttempts = 5;

      const tryCreateMap = () => {
        if (checkMapElement() || attempts >= maxAttempts) {
          return;
        }
        attempts++;
        setTimeout(tryCreateMap, 300);
      };

      tryCreateMap();
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      // Cleanup map
      const existingMap = (window as any)[`map_${property.id}`];
      if (existingMap) {
        existingMap.remove();
        delete (window as any)[`map_${property.id}`];
      }
    };
  }, [property, allProperties, activeTab]);

  // Otomatik ana fotoğraf kaydırma
  useEffect(() => {
    if (property?.images && property.images.length > 1) {
      const interval = setInterval(() => {
        setSelectedImageIndex((prev) =>
          prev === (property.images?.length || 1) - 1 ? 0 : prev + 1,
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [property?.images]);

  // Galeri kaydırma - seçili fotoğrafı takip etsin
  useEffect(() => {
    setGalleryCurrentIndex(selectedImageIndex);
  }, [selectedImageIndex]);

  // Scroll eventi ile danışman kartı dinamik değişimi - açıklama bölümüne geçince aktif
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      // Galeri yüksekliği + padding hesaplayarak açıklama bölümüne geçince sticky yap
      const triggerPoint = 600; // Galeri yaklaşık yüksekliği
      setIsScrolled(scrollPosition > triggerPoint);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Benzer ilanlar (aynı şehir/bölge)
  const similarProperties = allProperties
    .filter(
      (p) =>
        p.id !== property?.id &&
        p.location.includes(property?.location.split(",")[0] || ""),
    )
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
          backgroundAttachment: "fixed",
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
          backgroundAttachment: "fixed",
        }}
      >
        <Header />
        <div className="pt-1 p-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-white mb-4">
              İlan bulunamadı
            </h1>
            <Button
              onClick={() => setLocation("/properties")}
              className="bg-mvm-yellow text-black hover:bg-yellow-400"
            >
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
        backgroundAttachment: "fixed",
      }}
    >
      <Header />

      <main className="pt-20 sm:pt-24 pb-8 sm:pb-12">
        <div className="max-w-6xl mx-auto px-2 sm:px-4">
          {/* İlan Başlığı */}
          <div className="mb-4 sm:mb-6">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 leading-tight break-words">
              {property.title}
            </h1>
            <div className="flex items-start text-white/80">
              <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-2 mt-1 flex-shrink-0" />
              <span className="text-sm sm:text-base break-words">{property.location}</span>
            </div>
          </div>

          {/* Layout - Mobile: Stack vertically, Desktop: Side by side */}
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-stretch">
            {/* Sol - Ana Fotoğraf ve Galeri */}
            <div className="w-full lg:w-[465px] flex-shrink-0">
              {/* Ana Fotoğraf */}
              <div className="relative mb-3 sm:mb-4">
                <div
                  className="w-full h-[250px] sm:h-[300px] lg:h-[350px] bg-gray-200 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => setShowImageModal(true)}
                >
                  {currentImage ? (
                    <img
                      src={currentImage}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Camera className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Fotoğraf Sayısı */}
                {images.length > 0 && (
                  <div className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-black/70 text-white px-2 py-1 rounded text-xs sm:text-sm">
                    📷 {images.length}
                  </div>
                )}

                {/* Navigation Butonları */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImageIndex((prev) =>
                          prev > 0 ? prev - 1 : images.length - 1,
                        );
                      }}
                      className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1.5 sm:p-2 rounded-full hover:bg-black/70"
                    >
                      <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImageIndex((prev) =>
                          prev < images.length - 1 ? prev + 1 : 0,
                        );
                      }}
                      className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1.5 sm:p-2 rounded-full hover:bg-black/70"
                    >
                      <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
                    </button>
                  </>
                )}
              </div>

              {/* Küçük Fotoğraf Galerisi - 2 Sıra */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3">
                  {images.slice(0, 12).map((image, index) => (
                    <div
                      key={index}
                      className={`aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                        index === selectedImageIndex
                          ? "border-mvm-yellow"
                          : "border-gray-200"
                      }`}
                      onClick={() => setSelectedImageIndex(index)}
                    >
                      <img
                        src={image}
                        alt={`${property.title} - ${index + 1}`}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-200"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Orta - İlan Bilgileri ve Harita */}
            <div className="flex-1 flex flex-col h-full mt-4 lg:mt-0">
              <Card className="bg-white flex-grow">
                <CardContent className="p-0">
                  <div className="text-base sm:text-lg font-bold text-blue-600 px-3 pt-3 pb-1">
                    {property.price.toLocaleString("tr-TR")} ₺
                  </div>

                  <div className="px-3 pb-2">
                    <Badge variant="secondary" className="mb-2 text-xs">
                      {property.propertyType === "apartment"
                        ? "Daire"
                        : property.propertyType === "house"
                          ? "Ev"
                          : property.propertyType === "office"
                            ? "Ofis"
                            : property.propertyType === "land"
                              ? "Arsa"
                              : property.propertyType === "commercial"
                                ? "Ticari"
                                : property.propertyType}
                    </Badge>

                    <div className="flex items-center text-xs text-gray-600 mb-2">
                      <MapPin className="w-3 h-3 mr-1" />
                      {property.location}
                    </div>
                  </div>

                  <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="w-full"
                  >
                    <TabsList
                      className="grid w-full grid-cols-2 mx-2 sm:mx-3 mb-2 h-8"
                      style={{ width: "calc(100% - 1rem)" }}
                    >
                      <TabsTrigger value="details" className="text-xs">İlan Detayları</TabsTrigger>
                      <TabsTrigger value="map" className="text-xs">Konum & Çevre</TabsTrigger>
                    </TabsList>

                    <TabsContent value="details" className="px-2 sm:px-3 pb-3 mt-0">
                      <div className="space-y-1 mb-2">
                        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 border-b border-gray-200 pb-1 mb-2">
                          İlan Özellikleri
                        </h3>

                        {/* Temel Bilgiler - Daha kompakt */}
                        <div className="space-y-1.5 text-xs sm:text-sm">
                          {property.roomConfiguration && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Oda Sayısı:</span>
                              <span className="font-medium text-gray-900">
                                {property.roomConfiguration}
                              </span>
                            </div>
                          )}
                          {property.netArea && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">m² (Net):</span>
                              <span className="font-medium text-gray-900">
                                {property.netArea}
                              </span>
                            </div>
                          )}
                          {property.brutArea && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">m² (Brüt):</span>
                              <span className="font-medium text-gray-900">
                                {property.brutArea}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between py-0.5">
                            <span className="text-gray-600">Emlak Tipi:</span>
                            <span className="font-medium text-gray-900">
                              {property.propertyType === "apartment"
                                ? "Daire"
                                : property.propertyType === "house"
                                  ? "Ev"
                                  : property.propertyType === "office"
                                    ? "Ofis"
                                    : property.propertyType === "land"
                                      ? "Arsa"
                                      : property.propertyType === "commercial"
                                        ? "Ticari"
                                        : property.propertyType}
                            </span>
                          </div>
                          {property.bathrooms && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">
                                Banyo Sayısı:
                              </span>
                              <span className="font-medium text-gray-900">
                                {property.bathrooms}
                              </span>
                            </div>
                          )}
                          {property.buildingAge !== null && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Bina Yaşı:</span>
                              <span className="font-medium text-gray-900">
                                {Number(property.buildingAge) === 0
                                  ? "0-1"
                                  : property.buildingAge}
                              </span>
                            </div>
                          )}
                          {property.floor !== null && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">
                                Bulunduğu Kat:
                              </span>
                              <span className="font-medium text-gray-900">
                                {property.floor}
                              </span>
                            </div>
                          )}
                          {property.totalFloors && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Kat Sayısı:</span>
                              <span className="font-medium text-gray-900">
                                {property.totalFloors}
                              </span>
                            </div>
                          )}
                          {property.heating && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Isıtma:</span>
                              <span className="font-medium text-gray-900">
                                kombi
                              </span>
                            </div>
                          )}
                          {property.balcony && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Balkon:</span>
                              <span className="font-medium text-gray-900">
                                var
                              </span>
                            </div>
                          )}
                          {property.elevator && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Asansör:</span>
                              <span className="font-medium text-gray-900">
                                var
                              </span>
                            </div>
                          )}
                          {property.parking && (
                            <div className="flex justify-between py-0.5">
                              <span className="text-gray-600">Otopark:</span>
                              <span className="font-medium text-gray-900">
                                var
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="map" className="px-2 sm:px-3 pb-3 mt-0">
                      <div
                        className="h-48 sm:h-60 rounded-lg overflow-hidden bg-gray-100 border"
                        key={`map-container-${property.id}`}
                      >
                        {property.latitude && property.longitude ? (
                          <div
                            className="h-full w-full"
                            id={`property-detail-map-${property.id}`}
                            key={`map-${property.id}`}
                          ></div>
                        ) : (
                          <div className="h-full flex items-center justify-center text-gray-500 text-xs">
                            <MapPin className="w-4 h-4 mr-1" />
                            Konum bilgisi mevcut değil
                          </div>
                        )}
                      </div>
                      <div className="mt-2 text-xs text-gray-600 flex items-start">
                        <MapPin className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                        <span className="break-words">{property.location}</span>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>

            {/* Sağ - Danışman Kartı */}
            <div className="w-full lg:w-[220px] flex-shrink-0 flex flex-col justify-between h-full space-y-4 mt-4 lg:mt-0">
              {/* Danışman Kartı */}
              <div
                className={`transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "fixed top-20 right-4 z-30 w-[200px] shadow-2xl rounded-lg" : "relative"}`}
              >
                <Card
                  className={`bg-white ${isScrolled && window.innerWidth >= 1024 ? "shadow-2xl border border-gray-300 rounded-lg backdrop-blur-sm bg-white/95" : "shadow-md"}`}
                >
                  <CardContent className={`p-3 ${isScrolled && window.innerWidth >= 1024 ? "p-2" : ""}`}>
                    {consultant ? (
                      <div
                        className={`transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "space-y-2" : "space-y-3"}`}
                      >
                        {/* Danışman Fotoğrafı */}
                        <div
                          className={`rounded-full overflow-hidden bg-gray-100 flex-shrink-0 mx-auto transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "w-10 h-10" : "w-12 h-12 sm:w-14 sm:h-14"}`}
                        >
                          {consultant.imageUrl ? (
                            <img
                              src={consultant.imageUrl}
                              alt={consultant.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-mvm-yellow">
                              <span
                                className={`text-black font-bold transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "text-xs" : "text-sm sm:text-base"}`}
                              >
                                {consultant.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Danışman Bilgileri */}
                        <div className="text-center">
                          <h4
                            className={`font-semibold text-gray-900 transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "text-xs mb-1" : "text-sm mb-1"}`}
                          >
                            {consultant.name}
                          </h4>
                          <p
                            className={`text-gray-500 transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "text-xs mb-2" : "text-xs mb-2"}`}
                          >
                            {consultant.title || "Meram Sorumlusu"}
                          </p>

                          {/* İletişim Butonları */}
                          <div
                            className={`transition-all duration-300 ${isScrolled && window.innerWidth >= 1024 ? "flex gap-1 justify-center" : "space-y-1"}`}
                          >
                            {consultant.phone && (
                              <a
                                href={`tel:${consultant.phone}`}
                                className={`transition-all duration-300 ${
                                  isScrolled && window.innerWidth >= 1024
                                    ? "flex items-center justify-center w-8 h-8 rounded-full bg-green-100 hover:bg-green-200"
                                    : "flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 text-xs sm:text-sm"
                                }`}
                                title="Telefon"
                              >
                                <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                                {!(isScrolled && window.innerWidth >= 1024) && (
                                  <span className="text-green-700 font-medium">
                                    Ara
                                  </span>
                                )}
                              </a>
                            )}

                            {consultant.email && (
                              <a
                                href={`mailto:${consultant.email}`}
                                className={`transition-all duration-300 ${
                                  isScrolled && window.innerWidth >= 1024
                                    ? "flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 hover:bg-blue-200"
                                    : "flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-xs sm:text-sm"
                                }`}
                                title="E-posta"
                              >
                                <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                                {!(isScrolled && window.innerWidth >= 1024) && (
                                  <span className="text-blue-700 font-medium">
                                    E-posta
                                  </span>
                                )}
                              </a>
                            )}

                            {consultant.phone && (
                              <a
                                href={`https://wa.me/90${consultant.phone.replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`transition-all duration-300 ${
                                  isScrolled && window.innerWidth >= 1024
                                    ? "flex items-center justify-center w-8 h-8 rounded-full bg-green-100 hover:bg-green-200"
                                    : "flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 text-xs sm:text-sm"
                                }`}
                                title="WhatsApp"
                              >
                                <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                                {!(isScrolled && window.innerWidth >= 1024) && (
                                  <span className="text-green-700 font-medium">
                                    WhatsApp
                                  </span>
                                )}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`transition-all duration-300 ${isScrolled ? "space-y-2" : "space-y-3"}`}
                      >
                        {/* MVM Logo */}
                        <div
                          className={`bg-mvm-yellow rounded-full flex items-center justify-center flex-shrink-0 mx-auto transition-all duration-300 ${isScrolled ? "w-12 h-12" : "w-16 h-16"}`}
                        >
                          <span
                            className={`text-black font-bold transition-all duration-300 ${isScrolled ? "text-sm" : "text-lg"}`}
                          >
                            MVM
                          </span>
                        </div>

                        {/* MVM Bilgileri */}
                        <div className="text-center">
                          <h4
                            className={`font-bold text-gray-900 transition-all duration-300 ${isScrolled ? "text-sm mb-1" : "text-base mb-2"}`}
                          >
                            MVM Gayrimenkul
                          </h4>
                          <p
                            className={`text-gray-600 transition-all duration-300 ${isScrolled ? "text-xs mb-2" : "text-sm mb-3"}`}
                          >
                            Emlak Danışmanı
                          </p>

                          {/* İletişim Butonları */}
                          <div
                            className={`transition-all duration-300 ${isScrolled ? "flex gap-1 justify-center" : "space-y-2"}`}
                          >
                            <a
                              href="tel:+904448663"
                              className={`transition-all duration-300 ${
                                isScrolled
                                  ? "flex items-center justify-center w-8 h-8 rounded-full bg-green-100 hover:bg-green-200"
                                  : "flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 text-sm"
                              }`}
                              title="Telefon"
                            >
                              <Phone className="w-4 h-4 text-green-600" />
                              {!isScrolled && (
                                <span className="text-green-700 font-medium">
                                  444 86 63
                                </span>
                              )}
                            </a>

                            <a
                              href="mailto:info@mvmgayrimenkul.com"
                              className={`transition-all duration-300 ${
                                isScrolled
                                  ? "flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 hover:bg-blue-200"
                                  : "flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-sm"
                              }`}
                              title="E-posta"
                            >
                              <Mail className="w-4 h-4 text-blue-600" />
                              {!isScrolled && (
                                <span className="text-blue-700 font-medium">
                                  E-posta
                                </span>
                              )}
                            </a>

                            <a
                              href="https://wa.me/904448663"
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`transition-all duration-300 ${
                                isScrolled
                                  ? "flex items-center justify-center w-8 h-8 rounded-full bg-green-100 hover:bg-green-200"
                                  : "flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 text-sm"
                              }`}
                              title="WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4 text-green-600" />
                              {!isScrolled && (
                                <span className="text-green-700 font-medium">
                                  WhatsApp
                                </span>
                              )}
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* MVM Premium Reklam Bannerı - Sadece desktop scroll yapılmadığında görünür */}
              {!(isScrolled && window.innerWidth >= 1024) && (
                <div className="w-full h-44 sm:h-56 relative overflow-hidden rounded-xl shadow-2xl bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300">
                  {/* Logo Arka Plan */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-5">
                    <div className="text-gray-800 text-6xl sm:text-8xl font-black tracking-wider transform rotate-12">
                      MVM
                    </div>
                  </div>

                  {/* Ana içerik */}
                  <div className="relative h-full flex flex-col justify-center items-center text-center p-3 sm:p-6 bg-black/5">
                    {/* MVM Logo ve Başlık */}
                    <div className="mb-2 sm:mb-3">
                      <div className="inline-flex items-center bg-mvm-yellow text-black px-3 sm:px-6 py-1.5 sm:py-2 rounded-full font-black text-sm sm:text-xl tracking-wider shadow-lg">
                        🏠 MVM GAYRİMENKUL
                      </div>
                    </div>

                    {/* Emlak Sloganları Grid */}
                    <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1 sm:gap-2 mb-3 sm:mb-4">
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">✨ Hayalinizin Evi</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🏡 Güvenli Yatırım</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">⭐ En İyi Fiyat</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🚀 Hızlı Satış</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">💎 Kaliteli Hizmet</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🏆 20+ Yıl Deneyim</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🤝 Güvenilir Danışman</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">📍 Konya'da Lider</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">💰 Uygun Kredi</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🏠 Geniş Portföy</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">⚡ 7/24 Destek</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🎯 Hedef Odaklı</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">📞 Ücretsiz Danışma</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🎪 Müşteri Memnuniyeti</span>
                      </div>
                      <div className="bg-white/30 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg shadow-md border border-gray-300/30">
                        <span className="text-xs font-medium text-gray-800">🔑 Anahtarı Teslim</span>
                      </div>
                    </div>

                    {/* CTA Butonu */}
                    <button
                      onClick={() => setLocation("/properties")}
                      className="bg-gradient-to-r from-mvm-yellow to-amber-400 text-black px-4 sm:px-8 py-2 sm:py-3 rounded-full font-bold text-xs sm:text-sm hover:shadow-xl hover:scale-105 transition-all duration-300 uppercase tracking-wide shadow-lg"
                    >
                      🏠 TÜM İLANLARI KEŞFET
                    </button>
                  </div>

                  {/* Gölge Efekti */}
                  <div className="absolute inset-0 shadow-inner pointer-events-none"></div>
                </div>
              )}
            </div>
          </div>

          {/* Alt Kısım - Açıklama (Tam Genişlik) */}
          <div className="mt-6 sm:mt-8">
            {property.description && (
              <Card className="bg-white">
                <CardContent className="p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
                    İlan Açıklaması
                  </h3>
                  <div
                    className="text-gray-700 leading-relaxed prose prose-sm sm:prose-lg max-w-none"
                    dangerouslySetInnerHTML={{ __html: property.description }}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Fotoğraf Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-4xl w-[95vw] sm:w-full h-[70vh] sm:h-[80vh] p-0">
          <div className="relative w-full h-full">
            {currentImage ? (
              <img
                src={currentImage}
                alt={property?.title || ""}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <Camera className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
              </div>
            )}

            {/* Navigation */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev > 0 ? prev - 1 : images.length - 1,
                    )
                  }
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1.5 sm:p-2 rounded-full hover:bg-black/70"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-6 sm:h-6" />
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev < images.length - 1 ? prev + 1 : 0,
                    )
                  }
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1.5 sm:p-2 rounded-full hover:bg-black/70"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-6 sm:h-6 rotate-180" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
