import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Upload, ImagePlus, MapPin, ZoomIn, ZoomOut } from "lucide-react";
import { Property, Consultant, insertPropertySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getAllCities, getDistrictsOfCity, getNeighborhoodsOfDistrict } from "@/data/turkishCities";

interface PropertyFormProps {
  property?: Property | null;
  onClose: () => void;
}

export default function PropertyForm({ property, onClose }: PropertyFormProps) {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedCity, setSelectedCity] = useState(property?.city || "Konya");
  const [selectedDistrict, setSelectedDistrict] = useState(property?.district || "");
  const [mapZoom, setMapZoom] = useState(1);
  const [selectedLocation, setSelectedLocation] = useState<{lat: number, lng: number} | null>(
    property?.latitude && property?.longitude 
      ? { lat: parseFloat(property.latitude), lng: parseFloat(property.longitude) }
      : null
  );
  const mapRef = useRef<HTMLDivElement>(null);

  // Haritaya tıklama işlevi
  const handleMapClick = (event: React.MouseEvent) => {
    if (!mapRef.current) return;
    
    const rect = mapRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    
    // Konya koordinat aralığı (yaklaşık)
    const konyaBounds = {
      north: 37.92,
      south: 37.80,
      west: 32.40,
      east: 32.60
    };
    
    const lat = konyaBounds.south + (1 - y) * (konyaBounds.north - konyaBounds.south);
    const lng = konyaBounds.west + x * (konyaBounds.east - konyaBounds.west);
    
    setSelectedLocation({ lat, lng });
  };
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Danışmanları getir
  const { data: consultants = [] } = useQuery<Consultant[]>({
    queryKey: ["/api/consultants"],
  });

  const form = useForm({
    resolver: zodResolver(insertPropertySchema),
    defaultValues: {
      title: property?.title || "",
      description: property?.description || "",
      price: property?.price || 0,
      location: property?.location || "",
      city: property?.city || "Konya",
      district: property?.district || "",
      neighborhood: property?.neighborhood || "",
      brutArea: property?.brutArea || 0,
      netArea: property?.netArea || 0,
      propertyType: property?.propertyType || "",
      listingType: property?.listingType || "satılık",
      roomConfiguration: property?.roomConfiguration || "",
      status: property?.status || "active",
      imageUrl: property?.imageUrl || "",
      images: property?.images || [],
      consultantId: property?.consultantId || "",
      rooms: property?.rooms || 0,
      bathrooms: property?.bathrooms || 0,
      referenceNo: property?.referenceNo || "",
      latitude: property?.latitude || "",
      longitude: property?.longitude || "",
    },
  });

  // Koordinat güncelleme fonksiyonu
  useEffect(() => {
    if (selectedLocation) {
      form.setValue('latitude', selectedLocation.lat.toString());
      form.setValue('longitude', selectedLocation.lng.toString());
    }
  }, [selectedLocation, form]);

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/properties", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Başarılı",
        description: "İlan başarıyla oluşturuldu.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "İlan oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/properties/${property?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Başarılı",
        description: "İlan başarıyla güncellendi.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Hata",
        description: "İlan güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const uploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    
    const result = await response.json();
    return result.url;
  };

  const onSubmit = async (data: any) => {
    // Konum seçimi kontrolü
    if (!selectedLocation) {
      toast({
        title: "Hata",
        description: "Lütfen haritadan konum seçiniz.",
        variant: "destructive",
      });
      return;
    }

    try {
      let imageUrls: string[] = property?.images || [];
      
      if (imageFiles.length > 0) {
        setUploading(true);
        const uploadPromises = imageFiles.map(file => uploadImage(file));
        const newUrls = await Promise.all(uploadPromises);
        imageUrls = [...imageUrls, ...newUrls];
        setUploading(false);
      }

      const submitData = { 
        ...data, 
        images: imageUrls,
        imageUrl: imageUrls[0] || data.imageUrl // İlk fotoğrafı ana fotoğraf olarak ayarla
      };

      if (property) {
        updateMutation.mutate(submitData);
      } else {
        createMutation.mutate(submitData);
      }
    } catch (error) {
      setUploading(false);
      toast({
        title: "Hata",
        description: "Görseller yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setImageFiles(prev => [...prev, ...files]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center p-4">
      <Card className="bg-gray-900 border-gray-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="mvm-yellow-text text-xl font-bold">
            {property ? "İlan Düzenle" : "Yeni İlan Ekle"}
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:text-mvm-yellow"
          >
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Başlık</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-gray-800 border-gray-700 text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Açıklama</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="bg-gray-800 border-gray-700 text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Fiyat (₺)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="listingType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">İlan Türü</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="İlan türü seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="satılık">Satılık</SelectItem>
                          <SelectItem value="kiralık">Kiralık</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Konum Seçimi */}
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">İl</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedCity(value);
                          form.setValue("district", "");
                          form.setValue("neighborhood", "");
                          setSelectedDistrict("");
                        }}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="İl seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getAllCities().map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">İlçe</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          setSelectedDistrict(value);
                          form.setValue("neighborhood", "");
                        }}
                        defaultValue={field.value}
                        disabled={!selectedCity}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="İlçe seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getDistrictsOfCity(selectedCity).map((district) => (
                            <SelectItem key={district} value={district}>
                              {district}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="neighborhood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Mahalle</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={!selectedDistrict}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Mahalle seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getNeighborhoodsOfDistrict(selectedDistrict).map((neighborhood) => (
                            <SelectItem key={neighborhood} value={neighborhood}>
                              {neighborhood}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Detay Adres</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Sokak, bina no vb. detaylar" className="bg-gray-800 border-gray-700 text-white" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="brutArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Brüt Alan (m²)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="netArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Net Alan (m²)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          className="bg-gray-800 border-gray-700 text-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Mülk Tipi</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Mülk tipi seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="apartment">Daire</SelectItem>
                          <SelectItem value="house">Ev</SelectItem>
                          <SelectItem value="office">Ofis</SelectItem>
                          <SelectItem value="land">Arsa</SelectItem>
                          <SelectItem value="commercial">Ticari</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roomConfiguration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Oda Sayısı</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Oda sayısı seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1+1">1+1</SelectItem>
                          <SelectItem value="2+1">2+1</SelectItem>
                          <SelectItem value="3+1">3+1</SelectItem>
                          <SelectItem value="4+1">4+1</SelectItem>
                          <SelectItem value="4+2">4+2</SelectItem>
                          <SelectItem value="5+1">5+1</SelectItem>
                          <SelectItem value="5+2">5+2</SelectItem>
                          <SelectItem value="6+1">6+1</SelectItem>
                          <SelectItem value="7+1">7+1</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Durum</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Durum seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">Aktif</SelectItem>
                          <SelectItem value="sold">Satıldı</SelectItem>
                          <SelectItem value="rented">Kiralandı</SelectItem>
                          <SelectItem value="pending">Beklemede</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Yeni alanlar - Oda/Banyo sayıları ve Referans numarası */}
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="rooms"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Oda Sayısı</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white"
                          placeholder="3"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bathrooms"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Banyo Sayısı</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                          className="bg-gray-800 border-gray-700 text-white"
                          placeholder="2"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="referenceNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Referans No</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-gray-800 border-gray-700 text-white"
                          placeholder="MVM001"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* İnteraktif Harita Seçici */}
              <div className="space-y-4">
                <FormLabel className="text-white text-lg font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Konum Seçimi (Zorunlu)
                </FormLabel>
                <div className="space-y-2">
                  <p className="text-gray-400 text-sm">
                    Aşağıdaki haritaya tıklayarak ilanın konumunu işaretleyin. Zoom yaparak daha hassas konum seçimi yapabilirsiniz.
                  </p>
                  <div className="relative">
                    <div 
                      ref={mapRef}
                      onClick={handleMapClick}
                      className="w-full h-80 bg-gradient-to-br from-green-200 to-green-400 rounded-lg border-2 border-gray-700 cursor-crosshair relative overflow-hidden"
                      style={{
                        transform: `scale(${mapZoom})`,
                        transformOrigin: 'center center'
                      }}
                    >
                      {/* Konya şehir çerçevesi */}
                      <div className="absolute inset-4 border-2 border-dashed border-gray-600 rounded-xl bg-white bg-opacity-10" />
                      
                      {/* Konya etiketi */}
                      <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-3 py-1 rounded-lg text-sm font-bold">
                        KONYA
                      </div>
                      
                      {/* İlçe etikettleri */}
                      <div className="absolute top-16 left-8 text-xs text-gray-700 font-semibold">Meram</div>
                      <div className="absolute top-20 right-12 text-xs text-gray-700 font-semibold">Karatay</div>
                      <div className="absolute bottom-16 right-8 text-xs text-gray-700 font-semibold">Selçuklu</div>
                      
                      {/* Seçilen konum işareti */}
                      {selectedLocation && (
                        <div 
                          className="absolute w-6 h-6 bg-red-500 border-2 border-white rounded-full shadow-lg transform -translate-x-1/2 -translate-y-1/2 animate-pulse"
                          style={{
                            left: `${((selectedLocation.lng - 32.40) / (32.60 - 32.40)) * 100}%`,
                            top: `${(1 - (selectedLocation.lat - 37.80) / (37.92 - 37.80)) * 100}%`
                          }}
                        >
                          <div className="absolute inset-1 bg-red-600 rounded-full" />
                        </div>
                      )}
                    </div>
                    
                    {/* Zoom kontrolleri */}
                    <div className="absolute top-2 right-2 flex flex-col gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setMapZoom(prev => Math.min(3, prev + 0.5))}
                        className="p-1 h-8 w-8 bg-white hover:bg-gray-100"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setMapZoom(prev => Math.max(1, prev - 0.5))}
                        className="p-1 h-8 w-8 bg-white hover:bg-gray-100"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Koordinat bilgisi */}
                  {selectedLocation && (
                    <div className="bg-gray-800 p-3 rounded-lg text-sm">
                      <p className="text-green-400 font-semibold">✓ Konum seçildi</p>
                      <p className="text-gray-300">
                        Enlem: {selectedLocation.lat.toFixed(6)}, Boylam: {selectedLocation.lng.toFixed(6)}
                      </p>
                    </div>
                  )}
                  
                  {!selectedLocation && (
                    <div className="bg-red-900 bg-opacity-50 p-3 rounded-lg text-sm">
                      <p className="text-red-400 font-semibold">⚠ Konum seçimi zorunludur</p>
                      <p className="text-gray-300">Haritaya tıklayarak ilanın konumunu işaretleyin.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Konum Koordinatları (Otomatik) */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Enlem (Latitude)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-gray-800 border-gray-700 text-white"
                          placeholder="37.8667"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Boylam (Longitude)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-gray-800 border-gray-700 text-white"
                          placeholder="32.4833"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Danışman Seçimi */}
              <FormField
                control={form.control}
                name="consultantId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white">Sorumlu Danışman</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                          <SelectValue placeholder="Danışman seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {consultants.map((consultant) => (
                          <SelectItem key={consultant.id} value={consultant.id}>
                            {consultant.name} - {consultant.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Çoklu Fotoğraf Yükleme */}
              <div>
                <FormLabel className="text-white">Fotoğraflar</FormLabel>
                <div className="mt-2 border-2 border-dashed border-gray-600 rounded-lg p-6 text-center upload-area">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    id="imageUpload"
                  />
                  <label htmlFor="imageUpload" className="cursor-pointer">
                    <ImagePlus className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-400">
                      Birden fazla fotoğraf yükleyebilirsiniz
                    </p>
                  </label>
                </div>
                
                {/* Seçilen fotoğrafları göster */}
                {imageFiles.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {imageFiles.map((file, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-20 object-cover rounded border border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Mevcut fotoğrafları göster (düzenleme modunda) */}
                {property?.images && property.images.length > 0 && (
                  <div className="mt-4">
                    <p className="text-gray-400 text-sm mb-2">Mevcut fotoğraflar:</p>
                    <div className="grid grid-cols-3 gap-2">
                      {property.images.map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`Mevcut ${index + 1}`}
                          className="w-full h-20 object-cover rounded border border-gray-600"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-4 pt-4">
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending || uploading}
                  className="mvm-yellow hover:bg-yellow-300 flex-1"
                >
                  {uploading ? "Yükleniyor..." : (property ? "Güncelle" : "Oluştur")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="border-gray-600 text-gray-400 hover:bg-gray-800"
                >
                  İptal
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
