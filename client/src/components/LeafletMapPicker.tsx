import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LeafletMapPickerProps {
  selectedLocation: { lat: number; lng: number } | null;
  onLocationSelect: (location: { lat: number; lng: number }) => void;
  height?: string;
}

export default function LeafletMapPicker({ 
  selectedLocation, 
  onLocationSelect, 
  height = "400px" 
}: LeafletMapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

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

    // Haritaya tıklama olayını ekle
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      onLocationSelect({ lat, lng });
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [onLocationSelect]);

  // Seçilen konumu marker ile göster
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Önceki marker'ı kaldır
    if (markerRef.current) {
      mapInstanceRef.current.removeLayer(markerRef.current);
    }

    // Yeni konumu işaretle
    if (selectedLocation) {
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: 24px; 
            height: 24px; 
            background: #ef4444; 
            border: 3px solid white; 
            border-radius: 50%; 
            box-shadow: 0 3px 12px rgba(0,0,0,0.4);
            position: relative;
          ">
            <div style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              color: white;
              font-size: 12px;
              font-weight: bold;
            ">📍</div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([selectedLocation.lat, selectedLocation.lng], {
        icon: customIcon
      }).addTo(mapInstanceRef.current);

      markerRef.current = marker;

      // Haritayı seçilen konuma odakla (autoPan kapalı)
      mapInstanceRef.current.setView([selectedLocation.lat, selectedLocation.lng], 16, {
        animate: false // Smooth animation kapalı
      });
    }
  }, [selectedLocation]);

  return (
    <div 
      ref={mapRef} 
      style={{ height, width: '100%' }}
      className="rounded-lg border-2 border-gray-300 z-10"
    />
  );
}