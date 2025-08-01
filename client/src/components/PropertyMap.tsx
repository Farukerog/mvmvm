import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Property } from "@shared/schema";
import { X, Maximize2, Minimize2, Home, Bath, Square, MapPin, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PropertyMapProps {
  properties: Property[];
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

// Konya'nın ilçeleri
const KONYA_DISTRICTS = [
  "Meram", "Karatay", "Selçuklu", "Akşehir", "Beyşehir", "Bozkır", "Cihanbeyli",
  "Çeltik", "Çumra", "Derbent", "Derebucak", "Doğanhisar", "Emirgazi", "Ereğli",
  "Güneysınır", "Hadim", "Halkapınar", "Hüyük", "Ilgın", "Kadınhanı", "Karapınar",
  "Kulu", "Sarayönü", "Seydişehir", "Taşkent", "Tuzlukçu", "Yalıhüyük", "Yunak"
];

// Basit mahalle listesi (gerçek uygulamada API'den gelecek)
const NEIGHBORHOODS_BY_DISTRICT: Record<string, string[]> = {
  "Meram": ["Aydınlıkevler", "Büyükkirişçi", "Dumlupınar", "Fatih", "Hacıali", "Küçükkirişçi", "Matbaacı", "Melikgazi", "Necmettin Erbakan", "Uluırmak"],
  "Karatay": ["Akabe", "Aksinne", "Atatürk", "Aziziye", "Fetih", "Gazi", "Horozluhan", "Medrese", "Musalla", "Sancak"],
  "Selçuklu": ["Akademi", "Binkonut", "Bosna Hersek", "Esentepe", "Hanaybaşı", "Keykubat", "Kultur", "Maltepe", "Parsana", "Sille"]
};

// Konya merkez koordinatları
const KONYA_CENTER = { lat: 37.8667, lng: 32.4833 };

// Mock district boundaries (gerçek uygulamada GeoJSON olarak gelecek)
const DISTRICT_BOUNDARIES: Record<string, number[][]> = {
  "Meram": [
    [37.8800, 32.4500],
    [37.8900, 32.4700],
    [37.8700, 32.4900],
    [37.8600, 32.4700]
  ],
  "Karatay": [
    [37.8700, 32.4700],
    [37.8800, 32.4900],
    [37.8600, 32.5100],
    [37.8500, 32.4900]
  ],
  "Selçuklu": [
    [37.8500, 32.4900],
    [37.8600, 32.5100],
    [37.8400, 32.5300],
    [37.8300, 32.5100]
  ]
};

export default function PropertyMap({ properties, isFullscreen = false, onToggleFullscreen }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("all");
  const [hoveredProperty, setHoveredProperty] = useState<Property | null>(null);
  const [markers, setMarkers] = useState<any[]>([]);

  // Filtered properties based on selection
  const filteredProperties = properties.filter(property => {
    if (selectedDistrict && selectedDistrict !== "all" && property.district !== selectedDistrict) return false;
    if (selectedNeighborhood && selectedNeighborhood !== "all" && property.neighborhood !== selectedNeighborhood) return false;
    return property.latitude && property.longitude;
  });

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || map) return;

    // Simple map implementation using basic HTML/CSS
    // In production, you would use Google Maps, OpenStreetMap, or similar
    const mapElement = document.createElement('div');
    mapElement.style.cssText = `
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #a8e6cf 0%, #88d8a3 50%, #7dd3c9 100%);
      position: relative;
      overflow: hidden;
      border-radius: 8px;
    `;
    
    // Add Konya city outline
    const cityOutline = document.createElement('div');
    cityOutline.style.cssText = `
      position: absolute;
      top: 15%;
      left: 20%;
      right: 20%;
      bottom: 15%;
      border: 2px dashed #2c5530;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.1);
      pointer-events: none;
    `;
    mapElement.appendChild(cityOutline);
    
    // Add Konya label
    const cityLabel = document.createElement('div');
    cityLabel.style.cssText = `
      position: absolute;
      top: 10%;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.7);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: bold;
      pointer-events: none;
    `;
    cityLabel.textContent = 'KONYA';
    mapElement.appendChild(cityLabel);
    
    mapRef.current.appendChild(mapElement);
    setMap(mapElement);
  }, []);

  // Add property markers to map
  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.remove());
    const newMarkers: any[] = [];

    // Add district boundaries if selected
    if (selectedDistrict && DISTRICT_BOUNDARIES[selectedDistrict]) {
      const boundary = document.createElement('div');
      boundary.style.cssText = `
        position: absolute;
        border: 3px solid #FFD700;
        background: rgba(255, 215, 0, 0.1);
        border-radius: 20px;
        width: 200px;
        height: 150px;
        top: 20%;
        left: 30%;
        pointer-events: none;
      `;
      map.appendChild(boundary);
      newMarkers.push(boundary);
    }

    // Add property markers
    filteredProperties.forEach((property, index) => {
      const marker = document.createElement('div');
      marker.style.cssText = `
        position: absolute;
        width: 16px;
        height: 16px;
        background: #FFD700;
        border: 3px solid #000;
        border-radius: 50%;
        cursor: pointer;
        top: ${30 + (index % 4) * 15}%;
        left: ${25 + (index % 5) * 12}%;
        z-index: 10;
        transition: all 0.2s ease;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      `;
      
      marker.addEventListener('mouseenter', () => {
        setHoveredProperty(property);
        marker.style.transform = 'scale(1.5)';
        marker.style.background = '#FF6B35';
      });
      
      marker.addEventListener('mouseleave', () => {
        setHoveredProperty(null);
        marker.style.transform = 'scale(1)';
        marker.style.background = '#FFD700';
      });

      marker.addEventListener('click', () => {
        window.location.href = `/property/${property.id}`;
      });

      map.appendChild(marker);
      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    return () => {
      newMarkers.forEach(marker => marker.remove());
    };
  }, [map, filteredProperties, selectedDistrict]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className={`relative ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : 'h-96'}`}>
      {/* Controls */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start">
        <div className="flex gap-2">
          {/* District Filter */}
          <Select value={selectedDistrict} onValueChange={(value) => {
            setSelectedDistrict(value);
            setSelectedNeighborhood("all");
          }}>
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="İlçe Seç" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm İlçeler</SelectItem>
              {KONYA_DISTRICTS.map(district => (
                <SelectItem key={district} value={district}>{district}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Neighborhood Filter */}
          {selectedDistrict && (
            <Select value={selectedNeighborhood} onValueChange={setSelectedNeighborhood}>
              <SelectTrigger className="w-40 bg-white">
                <SelectValue placeholder="Mahalle Seç" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Mahalleler</SelectItem>
                {(NEIGHBORHOODS_BY_DISTRICT[selectedDistrict] || []).map(neighborhood => (
                  <SelectItem key={neighborhood} value={neighborhood}>{neighborhood}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="bg-white px-3 py-2 rounded-md text-sm font-medium">
            <MapPin className="w-4 h-4 inline mr-1" />
            {filteredProperties.length} İlan
          </div>
        </div>

        {/* Fullscreen Toggle */}
        {onToggleFullscreen && (
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleFullscreen}
            className="bg-white"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-4 h-4 mr-1" />
                Küçült
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4 mr-1" />
                Tam Ekran
              </>
            )}
          </Button>
        )}
      </div>

      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full relative">
        {/* Map will be rendered here */}
      </div>

      {/* Property Hover Details */}
      {hoveredProperty && (
        <div className="absolute bottom-4 left-4 right-4 z-20">
          <div className="bg-white rounded-lg shadow-lg p-4 max-w-sm">
            <div className="flex items-start gap-3">
              {hoveredProperty.imageUrl && (
                <img
                  src={hoveredProperty.imageUrl}
                  alt={hoveredProperty.title}
                  className="w-16 h-16 object-cover rounded-lg"
                />
              )}
              <div className="flex-1">
                <h3 className="font-bold text-sm mb-1">{hoveredProperty.title}</h3>
                <div className="text-lg font-bold text-mvm-yellow mb-1">
                  {formatPrice(hoveredProperty.price)}
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  <MapPin className="w-3 h-3 inline mr-1" />
                  {hoveredProperty.district}, {hoveredProperty.neighborhood}
                </div>
                <div className="flex gap-3 text-xs text-gray-600">
                  {hoveredProperty.rooms && (
                    <div className="flex items-center">
                      <Home className="w-3 h-3 mr-1" />
                      {hoveredProperty.rooms} oda
                    </div>
                  )}
                  {hoveredProperty.bathrooms && (
                    <div className="flex items-center">
                      <Bath className="w-3 h-3 mr-1" />
                      {hoveredProperty.bathrooms} banyo
                    </div>
                  )}
                  {hoveredProperty.netArea && (
                    <div className="flex items-center">
                      <Square className="w-3 h-3 mr-1" />
                      {hoveredProperty.netArea}m²
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 right-4 z-20 bg-white rounded-lg shadow-lg p-3">
        <div className="text-xs font-medium mb-2">Harita Açıklaması</div>
        <div className="flex items-center gap-2 text-xs mb-1">
          <div className="w-3 h-3 bg-mvm-yellow border border-black rounded-full"></div>
          İlan Konumu
        </div>
        {selectedDistrict && (
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 border-2 border-mvm-yellow bg-yellow-100 rounded"></div>
            {selectedDistrict} Sınırları
          </div>
        )}
      </div>

      {/* Close button for fullscreen */}
      {isFullscreen && onToggleFullscreen && (
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleFullscreen}
          className="absolute top-4 right-4 z-30 bg-white"
        >
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}