import { useState, useRef, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MapPin, Maximize } from "lucide-react";
import type { Property } from "@shared/schema";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';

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
  const markerClusterGroupRef = useRef<L.MarkerClusterGroup | null>(null);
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

    // Haritayı oluştur - popup ile hareket engellenmiş
    const map = L.map(mapRef.current, {
      preferCanvas: true,
      zoomControl: true,
      attributionControl: true,
      wheelPxPerZoomLevel: 100,
      maxBoundsViscosity: 0.5,
      zoomAnimation: true,
      fadeAnimation: true,
      markerZoomAnimation: true
    }).setView(konyaCenter, 12);

    // Popup açılırken harita hareketini tamamen engelle
    map.on('popupopen', () => {
      map.dragging.disable();
      map.touchZoom.disable();
      map.doubleClickZoom.disable();
      map.scrollWheelZoom.disable();
      map.boxZoom.disable();
      map.keyboard.disable();
    });

    map.on('popupclose', () => {
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();
    });

    // OpenStreetMap katmanını ekle
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
      minZoom: 8,
    }).addTo(map);

    // Marker cluster group oluştur
    const markerClusterGroup = L.markerClusterGroup({
      chunkedLoading: true,
      chunkInterval: 200,
      chunkDelay: 50,
      maxClusterRadius: 60,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      removeOutsideVisibleBounds: true,
      animate: true,
      iconCreateFunction: function(cluster) {
        const count = cluster.getChildCount();
        let className = 'marker-cluster-small';
        if (count >= 100) {
          className = 'marker-cluster-large';
        } else if (count >= 10) {
          className = 'marker-cluster-medium';
        }
        
        return L.divIcon({
          html: `<div style="
            background: #FFD700;
            border: 2px solid #000;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 14px;
            color: #000;
            box-shadow: 0 3px 10px rgba(0,0,0,0.3);
          "><span>${count}</span></div>`,
          className: 'custom-cluster-icon',
          iconSize: L.point(40, 40, true),
        });
      }
    });

    map.addLayer(markerClusterGroup);
    markerClusterGroupRef.current = markerClusterGroup;
    mapInstanceRef.current = map;

    return () => {
      if (markerClusterGroupRef.current) {
        markerClusterGroupRef.current.clearLayers();
        markerClusterGroupRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update markers when properties change
  useEffect(() => {
    if (!mapInstanceRef.current || !markerClusterGroupRef.current) return;

    // Clear existing markers from cluster group
    markerClusterGroupRef.current.clearLayers();
    markersRef.current = [];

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

    // Create markers in batches for better performance
    const createMarkerBatch = (properties: Property[], startIndex: number, batchSize: number) => {
      const endIndex = Math.min(startIndex + batchSize, properties.length);
      const markers: L.Marker[] = [];

      for (let i = startIndex; i < endIndex; i++) {
        const property = properties[i];
        if (!property.latitude || !property.longitude) continue;

        const lat = parseFloat(property.latitude);
        const lng = parseFloat(property.longitude);

        const customIcon = L.divIcon({
          className: 'custom-property-marker',
          html: `
            <div style="
              width: 28px; 
              height: 28px; 
              background: #FFD700; 
              border: 2px solid #000; 
              border-radius: 6px; 
              box-shadow: 0 2px 6px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 14px;
              cursor: pointer;
              transition: transform 0.2s;
            ">${getPropertyIcon(property.propertyType)}</div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([lat, lng], {
          icon: customIcon
        });

        // Popup with property details
        const popupContent = `
          <div class="property-popup" style="min-width: 200px;">
            <div style="display: flex; gap: 8px; margin-bottom: 6px;">
              ${property.imageUrl ? `<img src="${property.imageUrl}" alt="${property.title}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">` : ''}
              <div>
                <h3 style="margin: 0; font-size: 13px; font-weight: bold; color: #1a1a1a;">${property.title}</h3>
                <p style="margin: 0; font-size: 11px; color: #666;">${property.district}, ${property.city}</p>
              </div>
            </div>
            <div style="font-size: 11px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                <span>Fiyat:</span>
                <span style="font-weight: bold; color: #2563eb;">${formatPrice(property.price)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                <span>Tip:</span>
                <span>${property.propertyType}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                <span>Alan:</span>
                <span>${property.brutArea}m²</span>
              </div>
              <div style="background: #2563eb; color: white; padding: 4px 6px; border-radius: 3px; text-align: center; font-size: 10px; font-weight: bold; cursor: pointer; margin-top: 6px;" onclick="window.location.href='/property/${property.id}'">
                🔍 Detayları Görüntüle
              </div>
            </div>
          </div>
        `;

        // Dinamik popup pozisyonu
        const popupOptions = {
          closeButton: false,
          autoPan: false,
          autoClose: false,
          closeOnClick: false,
          closeOnEscapeKey: false,
          maxWidth: 200,
          className: 'leaflet-popup-smart'
        };

        marker.bindPopup(popupContent, popupOptions);

        // Akıllı popup konumlandırma ile hover
        marker.on('mouseover', (e) => {
          const map = e.target._map;
          const markerLatLng = marker.getLatLng();
          const markerPoint = map.latLngToContainerPoint(markerLatLng);
          const mapSize = map.getSize();
          
          // Popup pozisyonunu belirle
          let offset = [0, -35]; // Varsayılan: üstte
          
          // Eğer marker haritanın üst yarısında ise popup'ı altta göster
          if (markerPoint.y < mapSize.y * 0.5) {
            offset = [0, 20]; // Alt
          }
          
          // Sol/sağ kenar kontrolü
          if (markerPoint.x > mapSize.x * 0.75) {
            offset[0] = -80; // Popup'ı sola kaydır
          } else if (markerPoint.x < mapSize.x * 0.25) {
            offset[0] = 80; // Popup'ı sağa kaydır
          }
          
          // Popup offset'ini güncelle
          marker.getPopup().setLatLng(markerLatLng);
          marker.getPopup().options.offset = offset;
          
          setHoveredProperty(property);
          marker.openPopup();
        });

        marker.on('mouseout', () => {
          setHoveredProperty(null);
          marker.closePopup();
        });

        // Click event
        marker.on('click', () => {
          window.location.href = `/property/${property.id}`;
        });

        markers.push(marker);
      }

      return markers;
    };

    // Process properties in batches to avoid blocking UI
    const batchSize = 50;
    let currentIndex = 0;

    const processBatch = () => {
      if (currentIndex >= filteredProperties.length) {
        // All markers processed, fit bounds
        if (markersRef.current.length > 0) {
          const group = new L.FeatureGroup(markersRef.current);
          mapInstanceRef.current!.fitBounds(group.getBounds(), { 
            padding: [20, 20],
            maxZoom: 15 
          });
        }
        return;
      }

      const markers = createMarkerBatch(filteredProperties, currentIndex, batchSize);
      
      // Add markers to cluster group
      markers.forEach(marker => {
        markerClusterGroupRef.current!.addLayer(marker);
        markersRef.current.push(marker);
      });

      currentIndex += batchSize;

      // Process next batch after a short delay
      setTimeout(processBatch, 10);
    };

    // Start processing
    processBatch();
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