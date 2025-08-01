import { useState, useRef, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MapPin, Maximize } from "lucide-react";
import type { Property } from "@shared/schema";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface PropertyMapProps {
  properties: Property[];
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export default function LeafletPropertyMap({ properties, isFullscreen = false, onToggleFullscreen }: PropertyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("all");
  const [hoveredProperty, setHoveredProperty] = useState<Property | null>(null);

  // Filtered properties based on selection
  const filteredProperties = properties.filter(property => {
    if (selectedDistrict && selectedDistrict !== "all" && property.district !== selectedDistrict) return false;
    if (selectedNeighborhood && selectedNeighborhood !== "all" && property.neighborhood !== selectedNeighborhood) return false;
    return property.latitude && property.longitude;
  });

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Konya merkez koordinatları
    const konyaCenter: [number, number] = [37.8667, 32.4833];

    // Haritayı oluştur
    const map = L.map(mapRef.current).setView(konyaCenter, 12);

    // OpenStreetMap katmanını ekle
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers when properties change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current?.removeLayer(marker);
    });
    markersRef.current = [];

    // Add new markers
    filteredProperties.forEach((property) => {
      if (!property.latitude || !property.longitude) return;

      const lat = parseFloat(property.latitude);
      const lng = parseFloat(property.longitude);

      // Custom marker icon based on property type
      const getPropertyIcon = (propertyType: string) => {
        const iconMap: Record<string, string> = {
          'Ev': '🏠',
          'Villa': '🏡', 
          'Daire': '🏢',
          'Ofis': '🏢',
          'Arsa': '🌱',
          'Ticari': '🏪',
          'apartment': '🏢',
          'house': '🏠',
          'office': '🏢',
          'land': '🌱',
          'commercial': '🏪'
        };
        return iconMap[propertyType] || '🏠';
      };

      const customIcon = L.divIcon({
        className: 'custom-property-marker',
        html: `
          <div style="
            width: 32px; 
            height: 32px; 
            background: #FFD700; 
            border: 2px solid #000; 
            border-radius: 8px; 
            box-shadow: 0 3px 10px rgba(0,0,0,0.4);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            cursor: pointer;
          ">${getPropertyIcon(property.propertyType)}</div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([lat, lng], {
        icon: customIcon
      }).addTo(mapInstanceRef.current!);

      // Popup with property details - separate hover and click functionality
      const popupContent = `
        <div class="property-popup" style="min-width: 220px;">
          <div style="display: flex; gap: 10px; margin-bottom: 8px;">
            ${property.imageUrl ? `<img src="${property.imageUrl}" alt="${property.title}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;">` : ''}
            <div>
              <h3 style="margin: 0; font-size: 14px; font-weight: bold; color: #1a1a1a;">${property.title}</h3>
              <p style="margin: 0; font-size: 12px; color: #666;">${property.district}, ${property.city}</p>
            </div>
          </div>
          <div style="font-size: 12px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Fiyat:</span>
              <span style="font-weight: bold; color: #2563eb;">${formatPrice(property.price)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Tip:</span>
              <span>${property.propertyType}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Alan:</span>
              <span>${property.brutArea}m²</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>Oda:</span>
              <span>${property.roomConfiguration || property.rooms + ' oda'}</span>
            </div>
            <div style="background: #2563eb; color: white; padding: 6px 8px; border-radius: 4px; text-align: center; font-size: 11px; font-weight: bold; cursor: pointer;" onclick="window.location.href='/property/${property.id}'">
              🔍 Detayları Görüntüle
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        closeButton: true,
        autoPan: false // Prevent map jumping when popup opens
      });

      // Hover events - show popup on mouseover
      marker.on('mouseover', () => {
        setHoveredProperty(property);
        marker.openPopup();
      });

      marker.on('mouseout', () => {
        setHoveredProperty(null);
        marker.closePopup();
      });

      // Click event for marker - navigate to property detail
      marker.on('click', () => {
        window.location.href = `/property/${property.id}`;
      });

      markersRef.current.push(marker);
    });

    // Fit map to show all markers
    if (markersRef.current.length > 0) {
      const group = new L.FeatureGroup(markersRef.current);
      mapInstanceRef.current.fitBounds(group.getBounds(), { padding: [20, 20] });
    }
  }, [filteredProperties]);

  // Get unique districts and neighborhoods
  const districts = Array.from(new Set(properties.map(p => p.district).filter(Boolean)));
  const neighborhoods = selectedDistrict && selectedDistrict !== "all" 
    ? Array.from(new Set(properties.filter(p => p.district === selectedDistrict).map(p => p.neighborhood).filter(Boolean)))
    : [];

  return (
    <div className={`relative ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : 'w-full h-[500px]'}`}>
      {/* Controls */}
      <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start">
        <div className="flex gap-2">
          {/* District Filter */}
          <Select value={selectedDistrict} onValueChange={(value) => {
            setSelectedDistrict(value);
            setSelectedNeighborhood("all");
          }}>
            <SelectTrigger className="w-40 bg-white">
              <SelectValue placeholder="İlçe seçin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm İlçeler</SelectItem>
              {districts.map((district) => (
                <SelectItem key={district} value={district}>
                  {district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Neighborhood Filter */}
          {neighborhoods.length > 0 && (
            <Select value={selectedNeighborhood} onValueChange={setSelectedNeighborhood}>
              <SelectTrigger className="w-40 bg-white">
                <SelectValue placeholder="Mahalle seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Mahalleler</SelectItem>
                {neighborhoods.map((neighborhood) => (
                  <SelectItem key={neighborhood} value={neighborhood}>
                    {neighborhood}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Fullscreen Toggle */}
        {onToggleFullscreen && (
          <Button 
            onClick={onToggleFullscreen}
            size="sm"
            variant="outline"
            className="bg-white hover:bg-gray-100"
          >
            <Maximize className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Map Container */}
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg"
        style={{ minHeight: isFullscreen ? '100vh' : '500px' }}
      />

      {/* Property Count */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="bg-white bg-opacity-90 px-3 py-2 rounded-lg shadow-lg">
          <p className="text-sm font-semibold flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            {filteredProperties.length} ilan gösteriliyor
          </p>
        </div>
      </div>
    </div>
  );
}