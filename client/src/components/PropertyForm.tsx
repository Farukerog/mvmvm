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
import { X, Upload, ImagePlus, MapPin } from "lucide-react";
import { Property, Consultant, insertPropertySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getAllCities, getDistrictsOfCity, getNeighborhoodsOfDistrict } from "@/data/turkishCities";
import LeafletMapPicker from "./LeafletMapPicker";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface PropertyFormProps {
  property?: Property | null;
  onClose: () => void;
}

export default function PropertyForm({ property, onClose }: PropertyFormProps) {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedCity, setSelectedCity] = useState(property?.city || "Konya");
  const [selectedDistrict, setSelectedDistrict] = useState(property?.district || "");
  const [selectedLocation, setSelectedLocation] = useState<{lat: number, lng: number} | null>(
    property?.latitude && property?.longitude 
      ? { lat: parseFloat(property.latitude), lng: parseFloat(property.longitude) }
      : null
  );
  const [description, setDescription] = useState(property?.description || "");

  // Quill editör konfigürasyonu
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  const quillFormats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'list', 'bullet', 'indent',
    'align', 'link', 'image'
  ];

  // Harita konum seçim işlevi
  const handleLocationSelect = (location: { lat: number; lng: number }) => {
    setSelectedLocation(location);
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
      price: property?.price || "",
      location: property?.location || "",
      city: property?.city || "Konya",
      district: property?.district || "",
      neighborhood: property?.neighborhood || "",
      brutArea: property?.brutArea || "",
      netArea: property?.netArea || "",
      propertyType: property?.propertyType || "",
      listingType: property?.listingType || "satılık",
      roomConfiguration: property?.roomConfiguration || "",
      status: property?.status || "active",
      imageUrl: property?.imageUrl || "",
      images: property?.images || [],
      consultantId: property?.consultantId || "",
      bathrooms: property?.bathrooms || "",
      referenceNo: property?.referenceNo || "",
      latitude: property?.latitude || "",
      longitude: property?.longitude || "",
      // Yeni alanlar
      buildingAge: property?.buildingAge || "",
      floor: property?.floor || "",
      totalFloors: property?.totalFloors || "",
      heating: property?.heating || "",
      kitchen: property?.kitchen || "",
      balcony: property?.balcony || "",
      elevator: property?.elevator || "",
      parking: property?.parking || "",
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
                      <div className="bg-gray-800 border border-gray-700 rounded-md">
                        <ReactQuill
                          value={field.value || ""}
                          onChange={(value) => {
                            field.onChange(value);
                            setDescription(value);
                          }}
                          modules={quillModules}
                          formats={quillFormats}
                          theme="snow"
                          placeholder="İlan açıklamasını buraya yazın..."
                          style={{
                            backgroundColor: '#1f2937',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px'
                          }}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-gray-400 mt-1">
                      Kalın yazı, renkli yazı, listeler ve diğer formatları kullanabilirsiniz
                    </p>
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
                          {...field}
                          placeholder="örn: 1500000 (1,5 milyon için)"
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, ''); // Sadece rakamları al
                            field.onChange(value ? Number(value) : '');
                          }}
                          value={field.value ? field.value.toString() : ''}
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
                          {...field}
                          placeholder="örn: 120"
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            field.onChange(value ? Number(value) : '');
                          }}
                          value={field.value ? field.value.toString() : ''}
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
                          {...field}
                          placeholder="örn: 95"
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            field.onChange(value ? Number(value) : '');
                          }}
                          value={field.value ? field.value.toString() : ''}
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
                          <SelectItem value="daire">Daire</SelectItem>
                          <SelectItem value="mustakil-ev">Müstakil Ev</SelectItem>
                          <SelectItem value="villa">Villa</SelectItem>
                          <SelectItem value="dublex">Dublex</SelectItem>
                          <SelectItem value="rezidans">Rezidans</SelectItem>
                          <SelectItem value="apart">Apart</SelectItem>
                          <SelectItem value="ciftlik-evi">Çiftlik Evi</SelectItem>
                          <SelectItem value="kosk">Köşk</SelectItem>
                          <SelectItem value="yazlik">Yazlık</SelectItem>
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
                          <SelectItem value="1+0">1+0 (Stüdyo)</SelectItem>
                          <SelectItem value="1+1">1+1</SelectItem>
                          <SelectItem value="2+1">2+1</SelectItem>
                          <SelectItem value="3+1">3+1</SelectItem>
                          <SelectItem value="4+1">4+1</SelectItem>
                          <SelectItem value="4+2">4+2</SelectItem>
                          <SelectItem value="5+1">5+1</SelectItem>
                          <SelectItem value="5+2">5+2</SelectItem>
                          <SelectItem value="6+1">6+1</SelectItem>
                          <SelectItem value="7+">7+ oda</SelectItem>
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

              {/* Banyo Sayısı ve Referans No */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="bathrooms"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Banyo Sayısı</FormLabel>
                      <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Banyo sayısı seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">1</SelectItem>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                        </SelectContent>
                      </Select>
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

              {/* Yeni İlan Özellikleri */}
              <div className="grid grid-cols-3 gap-4">
                {/* Bina Yaşı */}
                <FormField
                  control={form.control}
                  name="buildingAge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Bina Yaşı</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">0 (Sıfır Bina)</SelectItem>
                          <SelectItem value="1-5">1-5 yıl</SelectItem>
                          <SelectItem value="6-10">6-10 yıl</SelectItem>
                          <SelectItem value="11-15">11-15 yıl</SelectItem>
                          <SelectItem value="16-20">16-20 yıl</SelectItem>
                          <SelectItem value="21-25">21-25 yıl</SelectItem>
                          <SelectItem value="26-30">26-30 yıl</SelectItem>
                          <SelectItem value="31+">31+ yıl</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Bulunduğu Kat */}
                <FormField
                  control={form.control}
                  name="floor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Bulunduğu Kat</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="bodrum">Bodrum</SelectItem>
                          <SelectItem value="zemin">Zemin</SelectItem>
                          <SelectItem value="1">1. Kat</SelectItem>
                          <SelectItem value="2">2. Kat</SelectItem>
                          <SelectItem value="3">3. Kat</SelectItem>
                          <SelectItem value="4">4. Kat</SelectItem>
                          <SelectItem value="5">5. Kat</SelectItem>
                          <SelectItem value="6">6. Kat</SelectItem>
                          <SelectItem value="7">7. Kat</SelectItem>
                          <SelectItem value="8">8. Kat</SelectItem>
                          <SelectItem value="9">9. Kat</SelectItem>
                          <SelectItem value="10">10. Kat</SelectItem>
                          <SelectItem value="11+">11+ Kat</SelectItem>
                          <SelectItem value="cati">Çatı Katı</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Kat Sayısı */}
                <FormField
                  control={form.control}
                  name="totalFloors"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Kat Sayısı</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">1 Katlı</SelectItem>
                          <SelectItem value="2">2 Katlı</SelectItem>
                          <SelectItem value="3">3 Katlı</SelectItem>
                          <SelectItem value="4">4 Katlı</SelectItem>
                          <SelectItem value="5">5 Katlı</SelectItem>
                          <SelectItem value="6">6 Katlı</SelectItem>
                          <SelectItem value="7">7 Katlı</SelectItem>
                          <SelectItem value="8">8 Katlı</SelectItem>
                          <SelectItem value="9">9 Katlı</SelectItem>
                          <SelectItem value="10+">10+ Katlı</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Isıtma */}
                <FormField
                  control={form.control}
                  name="heating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Isıtma</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="merkezi">Merkezi Sistem</SelectItem>
                          <SelectItem value="kombi">Kombi (Doğalgaz)</SelectItem>
                          <SelectItem value="kalorifer">Kalorifer</SelectItem>
                          <SelectItem value="klima">Klima</SelectItem>
                          <SelectItem value="elektrikli">Elektrikli Radyatör</SelectItem>
                          <SelectItem value="jeotermal">Jeotermal</SelectItem>
                          <SelectItem value="gunes">Güneş Enerjisi</SelectItem>
                          <SelectItem value="soba">Soba</SelectItem>
                          <SelectItem value="fancoil">Fancoil Ünitesi</SelectItem>
                          <SelectItem value="yerden">Yerden Isıtma</SelectItem>
                          <SelectItem value="yok">Isıtma Sistemi Yok</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Mutfak */}
                <FormField
                  control={form.control}
                  name="kitchen"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Mutfak</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="açık">Açık Mutfak</SelectItem>
                          <SelectItem value="kapalı">Kapalı Mutfak</SelectItem>
                          <SelectItem value="amerikan">Amerikan Mutfak</SelectItem>
                          <SelectItem value="ayrı">Ayrı Mutfak</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Balkon */}
                <FormField
                  control={form.control}
                  name="balcony"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Balkon</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="var">Var</SelectItem>
                          <SelectItem value="yok">Yok</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Asansör */}
                <FormField
                  control={form.control}
                  name="elevator"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Asansör</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="var">Var</SelectItem>
                          <SelectItem value="yok">Yok</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Otopark */}
                <FormField
                  control={form.control}
                  name="parking"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Otopark</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                            <SelectValue placeholder="Seçiniz" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="var">Var</SelectItem>
                          <SelectItem value="yok">Yok</SelectItem>
                          <SelectItem value="açık">Açık Otopark</SelectItem>
                          <SelectItem value="kapalı">Kapalı Otopark</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Leaflet Harita Seçici */}
              <div className="space-y-4">
                <FormLabel className="text-white text-lg font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Konum Seçimi (Zorunlu)
                </FormLabel>
                <div className="space-y-2">
                  <p className="text-gray-400 text-sm">
                    Aşağıdaki haritaya tıklayarak ilanın tam konumunu işaretleyin. Haritayı zoom yaparak hassas konum seçimi yapabilirsiniz.
                  </p>
                  
                  <LeafletMapPicker 
                    selectedLocation={selectedLocation}
                    onLocationSelect={handleLocationSelect}
                    height="400px"
                  />
                  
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
                      <p className="text-gray-300">Gerçek haritaya tıklayarak ilanın konumunu işaretleyin.</p>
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
