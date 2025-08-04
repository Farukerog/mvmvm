import Footer from "@/components/Footer";
import { useState, useMemo, useEffect } from "react";
import { Calculator, TrendingUp, MapPin, Building, Home, Loader2, ArrowRight, DollarSign, BarChart3, Brain, ExternalLink, Phone, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import backgroundTexture from "@assets/dccb62a3-83f1-4e54-a76a-b45bfeb0b067_1754305629659.jpg";

// Konya şehir ve ilçe verileri - Resmi kaynaklardan alınmış güncel mahalle listesi (2025)
// Meram: 69 mahalle, Selçuklu: 72 mahalle, Karatay: 63 mahalle
const locationsData = [
  {
    il: "Konya",
    ilceler: [
      {
        ilce: "Meram",
        mahalleler: [
          "Alakova Mahallesi", "Alavardı Mahallesi", "Ali Ulvi Kurucu Mahallesi", "Alpaslan Mahallesi",
          "Aşkan Mahallesi", "Ateşbaz Veli Mahallesi", "Ayanbey Mahallesi", "Aydoğdu Mahallesi",
          "Aymanas Mahallesi", "Bahçeşehir Mahallesi", "Bayat Mahallesi", "Boruktolu Mahallesi",
          "Botsa Mahallesi", "Boyalı Mahallesi", "Çarıklar Mahallesi", "Çaybaşı Mahallesi",
          "Çayırbağı Mahallesi", "Çomaklar Mahallesi", "Çomaklı Mahallesi", "Çukurçimen Mahallesi",
          "Dere Mahallesi", "Durunday Mahallesi", "Erenkaya Mahallesi", "Evliyatekke Mahallesi",
          "Gödene Mahallesi", "Hadimi Mahallesi", "Harmancık Mahallesi", "Hasanşeyh Mahallesi",
          "Hatip Mahallesi", "Hatunsaray Mahallesi", "Havzan Mahallesi", "İkipınar Mahallesi",
          "İnlice Mahallesi", "Karaağaç Mahallesi", "Karadiğin Mahallesi", "Karadiğinderesi Mahallesi",
          "Karahüyük Mahallesi", "Kaşınhanı Mahallesi", "Kavak Mahallesi", "Kayadibi Mahallesi",
          "Kayalı Mahallesi", "Kayhüyük Mahallesi", "Kızılören Mahallesi", "Kilistra Mahallesi",
          "Konevi Mahallesi", "Kovanağzı Mahallesi", "Kozağaç Mahallesi", "Köyceğiz Mahallesi",
          "Kumralı Mahallesi", "Lalebahçe Mahallesi", "Melikşah Mahallesi", "Osman Gazi Mahallesi",
          "Pamukcu Mahallesi", "Pirebi Mahallesi", "Sadıklar Mahallesi", "Sağlık Mahallesi",
          "Sahibata Mahallesi", "Sarıkız Mahallesi", "Sefaköy Mahallesi", "Uluğbey Mahallesi",
          "Uluırmak Mahallesi", "Uzunharmanlar Mahallesi", "Yaka Mahallesi", "Yatağan Mahallesi",
          "Yaylapınar Mahallesi", "Yenibahçe Mahallesi", "Yenişehir Mahallesi", "Yeşildere Mahallesi",
          "Yeşiltekke Mahallesi"
        ]
      },
      {
        ilce: "Selçuklu", 
        mahalleler: [
          "Akademi Mahallesi", "Akıncılar Mahallesi", "Akpınar Mahallesi", "Akşemsettin Mahallesi",
          "Ardıçlı Mahallesi", "Aşağıpınarbaşı Mahallesi", "Aydınlıkevler Mahallesi", "Bağrıkurt Mahallesi",
          "Başarakavak Mahallesi", "Bedir Mahallesi", "Beyhekim Mahallesi", "Biçer Mahallesi",
          "Bilecik Mahallesi", "Binkonutlar Mahallesi", "Bosna Hersek Mahallesi", "Buhara Mahallesi",
          "Büyükkayacık Mahallesi", "Cumhuriyet Mahallesi", "Çaldere Mahallesi", "Çaltı Mahallesi",
          "Çandır Mahallesi", "Dağdere Mahallesi", "Dokuz Mahallesi", "Dumlupınar Mahallesi",
          "Eğribayat Mahallesi", "Erenköy Mahallesi", "Esenler Mahallesi", "Fatih Mahallesi",
          "Ferhuniye Mahallesi", "Feritpaşa Mahallesi", "Güvenç Mahallesi", "Hacıkaymak Mahallesi",
          "Hanaybaşı Mahallesi", "Hocacihan Mahallesi", "Horozluhan Mahallesi", "Hüsamettin Çelebi Mahallesi",
          "Işıklar Mahallesi", "İhsaniye Mahallesi", "Kaleköy Mahallesi", "Karaömerler Mahallesi",
          "Kervan Mahallesi", "Kılınçarslan Mahallesi", "Kınık Mahallesi", "Kızılcakuyu Mahallesi",
          "Kosova Mahallesi", "Küçükmuhsine Mahallesi", "Malazgirt Mahallesi", "Mehmet Akif Mahallesi",
          "Meydanköy Mahallesi", "Musalla Bağları Mahallesi", "Nişantaş Mahallesi", "Parsana Mahallesi",
          "Sakarya Mahallesi", "Salahattin Mahallesi", "Sancak Mahallesi", "Sarayköy Mahallesi",
          "Sarıcalar Mahallesi", "Selahaddin-i Eyyubi Mahallesi", "Selçuk Mahallesi", "Sızma Mahallesi",
          "Sille Mahallesi", "Sille Ak Mahallesi", "Sulutaş Mahallesi", "Şeker Mahallesi",
          "Şeyh Şamil Mahallesi", "Tatköy Mahallesi", "Tepekent Mahallesi", "Tömek Mahallesi",
          "Ulumuhsine Mahallesi", "Yazıbelen Mahallesi", "Yazır Mahallesi", "Yukarıpınarbaşı Mahallesi"
        ]
      },
      {
        ilce: "Karatay",
        mahalleler: [
          "Acidort Mahallesi", "Ağsaklı Mahallesi", "Akabe Mahallesi", "Akbaş Mahallesi",
          "Akörenkışla Mahallesi", "Araplar Mahallesi", "Aziziye Mahallesi", "Bakırtolu Mahallesi",
          "Başak Mahallesi", "Başgötüren Mahallesi", "Beşağıl Mahallesi", "Büyükburnak Mahallesi",
          "Çatalhüyük Mahallesi", "Çengilti Mahallesi", "Çimenlik Mahallesi", "Divanlar Mahallesi",
          "Emirgazi Mahallesi", "Erenler Mahallesi", "Erler Mahallesi", "Esentepe Mahallesi",
          "Fetih Mahallesi", "Fevziçakmak Mahallesi", "Gaziosmanpaşa Mahallesi", "Göçü Mahallesi",
          "Haciveyiszade Mahallesi", "Hamzaoğlu Mahallesi", "Hayıroğlu Mahallesi", "İpekler Mahallesi",
          "İsmil Mahallesi", "İstiklal Mahallesi", "İşgalaman Mahallesi", "Kalenderhane Mahallesi",
          "Karaaslan Mahallesi", "Karadona Mahallesi", "Karakaya Mahallesi", "Katrancı Mahallesi",
          "Keçeciler Mahallesi", "Kızören Mahallesi", "Köseali Mahallesi", "Kumköprü Mahallesi",
          "Mengene Mahallesi", "Nakipoğlu Mahallesi", "Obruk Mahallesi", "Ortakonak Mahallesi",
          "Ovakavağı Mahallesi", "Sakyatan Mahallesi", "Saraçoğlu Mahallesi", "Sarıyakup Mahallesi",
          "Sedirler Mahallesi", "Selimsultan Mahallesi", "Sultan Mesud Mahallesi", "Sürüç Mahallesi",
          "Şatır Mahallesi", "Şemsi Tebrizi Mahallesi", "Tatlıcak Mahallesi", "Ulubatlıhasan Mahallesi",
          "Yağlıbayat Mahallesi", "Yarma Mahallesi", "Yavşankuyu Mahallesi", "Yediler Mahallesi",
          "Yenice Mahallesi", "Yenikent Mahallesi", "Zincirli Mahallesi"
        ]
      }
    ]
  }
];

interface ValuationResult {
  estimatedValue?: number;
  minValue?: number;
  maxValue?: number;
  pricePerSquareMeter?: number;
  marketTrend?: string;
  confidence?: number;
  factors?: {
    location: string;
    condition: string;
    amenities: string;
    marketDemand: string;
  };
  comparables?: Array<{
    address: string;
    price: number;
    area: number;
    rooms: string;
    distance: string;
    source: string;
  }>;
  dataSource?: string;
  analysisDate?: string;
  error?: string;
  message?: string;
}

export default function AIAnalysis() {
  const { toast } = useToast();
  
  // Consultants verilerini çek
  const { data: consultants = [] } = useQuery({
    queryKey: ["/api/consultants"],
  });
  
  // İlk consultant'ın telefon numarasını al (varsa)
  const primaryPhone = (consultants as any[])[0]?.phone || "+905555555555";
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [realListings, setRealListings] = useState<any[]>([]);
  const [form, setForm] = useState({
    city: "Konya",
    district: "",
    neighborhood: "",
    propertyType: "",
    area: "",
    roomCount: "",
    buildingAge: "",
    floor: "",
    heating: "central",
  });

  // Seçilen şehre göre kullanılabilir ilçeler
  const availableDistricts = useMemo(() => {
    if (!form.city) return [];
    const selectedCity = locationsData.find(city => city.il.toLowerCase() === form.city.toLowerCase());
    return selectedCity ? selectedCity.ilceler : [];
  }, [form.city]);

  // Seçilen ilçeye göre kullanılabilir mahalleler
  const availableNeighborhoods = useMemo(() => {
    if (!form.district) return [];
    const selectedDistrict = availableDistricts.find(district => district.ilce === form.district);
    return selectedDistrict ? selectedDistrict.mahalleler : [];
  }, [form.district, availableDistricts]);

  // Şehir değiştiğinde ilçe ve mahalle sıfırla
  const handleCityChange = (value: string) => {
    setForm(prev => ({ ...prev, city: value, district: "", neighborhood: "" }));
  };

  // İlçe değiştiğinde mahalle sıfırla
  const handleDistrictChange = (value: string) => {
    setForm(prev => ({ ...prev, district: value, neighborhood: "" }));
  };

  // Mahalle adını temizle
  const cleanNeighborhoodName = (name: string) => {
    return name
      .replace(/\s+Mahallesi\s*$/i, '')
      .replace(/\s+Köyü\s*$/i, '')
      .trim();
  };

  // Gerçek ilanları çekme mutation'ı
  const fetchListingsMutation = useMutation({
    mutationFn: async (formData: typeof form) => {
      const response = await apiRequest("POST", "/api/fetch-real-listings", {
        location: formData.district,
        propertyType: formData.propertyType,
        area: formData.area,
        roomCount: formData.roomCount,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'İlan verisi alınamadı');
      }
      
      return await response.json();
    },
    onSuccess: (data: { listings: any[] }) => {
      setRealListings(data.listings || []);
      toast({
        title: "Güncel İlanlar Alındı",
        description: `${data.listings?.length || 0} adet güncel ilan bulundu.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "İlan Çekme Hatası",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // AI analiz mutation'ı - Gerçek OpenAI API kullanarak
  const analysisMutation = useMutation({
    mutationFn: async (formData: typeof form) => {
      const location = `${formData.city}, ${formData.district}, ${formData.neighborhood}`.replace(/,\s*,/g, ',').replace(/^,|,$/g, '');
      
      const response = await apiRequest("POST", "/api/ai-analysis", {
        location,
        propertyType: formData.propertyType,
        area: formData.area,
        roomCount: formData.roomCount,
        buildingAge: formData.buildingAge,
        floor: formData.floor,
        heating: formData.heating
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'AI analiz hatası');
      }
      
      return await response.json();
    },
    onSuccess: (data: any) => {
      setResult(data);
      // Response'tan gerçek ilanları al
      if (data.realListings) {
        setRealListings(data.realListings);
        console.log("Gerçek ilanlar frontend'e geldi:", data.realListings.length);
      }
      toast({
        title: "AI Değerleme Tamamlandı",
        description: "Sahibinden.com verilerinden güncel analiz yapıldı.",
      });
    },
    onError: (error: Error) => {
      if (error.message === 'emsal_bulunamadi') {
        setResult({
          error: 'emsal_bulunamadi',
          message: 'Bu mahalle için emsal bulunamadı. Gerçek fiyat tam değerleme için bizimle iletişime geçin.'
        });
      } else {
        toast({
          title: "Değerleme Hatası",
          description: error.message,
          variant: "destructive",
        });
      }
    },
  });

  const handleFetchListings = () => {
    if (!form.district || !form.propertyType || !form.area || !form.roomCount) {
      toast({
        title: "Eksik Bilgiler",
        description: "Lütfen ilçe, emlak tipi, alan ve oda sayısını doldurun.",
        variant: "destructive",
      });
      return;
    }

    fetchListingsMutation.mutate(form);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.district || !form.propertyType || !form.area || !form.roomCount) {
      toast({
        title: "Eksik Bilgiler",
        description: "Lütfen ilçe, emlak tipi, alan ve oda sayısını doldurun.",
        variant: "destructive",
      });
      return;
    }

    analysisMutation.mutate(form);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
    }).format(price);
  };

  useEffect(() => {
    document.title = "AI Emlak Değerleme - MVM Gayrimenkul";
  }, []);

  return (
    <div 
      className="min-h-screen relative"
      style={{
        backgroundImage: `url(${backgroundTexture})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-black/40 z-0"></div>
      
      <Header />
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-20">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Brain className="w-12 h-12 text-mvm-yellow mr-3 drop-shadow-lg" />
            <h1 className="text-4xl font-bold text-white drop-shadow-lg">
              AI Emlak Analizi
            </h1>
          </div>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto drop-shadow-md">
            Yapay zeka destekli teknolojimizle gayrimenkulünüzün gerçek piyasa değerini öğrenin. 
            Konya emlak piyasasından güncel verilerle analiz yapıyoruz.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Bölümü */}
          <Card className="border-2 border-mvm-yellow/20 bg-white shadow-xl">
            <CardHeader className="bg-gradient-to-r from-mvm-yellow/10 to-mvm-yellow/5">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center text-2xl text-gray-900">
                    <Calculator className="w-7 h-7 mr-3 text-mvm-yellow" />
                    Ücretsiz AI Değerleme
                  </CardTitle>
                  <CardDescription className="mt-2 text-gray-600 text-base">
                    Konya emlak piyasası verilerini analiz ederek en doğru tahminler
                  </CardDescription>
                </div>
                <Badge className="bg-green-500 text-white px-4 py-2 text-sm font-bold">
                  ÜCRETSİZ
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Konum Bilgileri */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-mvm-yellow" />
                    Konum Bilgileri
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">Şehir</Label>
                      <Select value={form.city} onValueChange={handleCityChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Şehir seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          {locationsData.map((city) => (
                            <SelectItem key={city.il} value={city.il}>
                              {city.il}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="district">İlçe *</Label>
                      <Select 
                        value={form.district} 
                        onValueChange={handleDistrictChange}
                        disabled={!form.city}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={form.city ? "İlçe seçin" : "Önce şehir seçin"} />
                        </SelectTrigger>
                        <SelectContent>
                          {availableDistricts.map((district) => (
                            <SelectItem key={district.ilce} value={district.ilce}>
                              {district.ilce}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="neighborhood">Mahalle</Label>
                      <Select 
                        value={form.neighborhood} 
                        onValueChange={(value) => setForm(prev => ({ ...prev, neighborhood: value }))}
                        disabled={!form.district}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={form.district ? "Mahalle seçin" : "Önce ilçe seçin"} />
                        </SelectTrigger>
                        <SelectContent>
                          {availableNeighborhoods.map((neighborhood) => (
                            <SelectItem key={neighborhood} value={neighborhood}>
                              {cleanNeighborhoodName(neighborhood)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Emlak Özellikleri */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Building className="w-5 h-5 mr-2 text-mvm-yellow" />
                    Emlak Özellikleri
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Emlak Tipi *</Label>
                      <Select value={form.propertyType} onValueChange={(value) => setForm(prev => ({ ...prev, propertyType: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Emlak tipi seçin" />
                        </SelectTrigger>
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
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="area">Alan (m²) *</Label>
                        <Input
                          id="area"
                          placeholder="120"
                          value={form.area}
                          onChange={(e) => setForm(prev => ({ ...prev, area: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Oda Sayısı *</Label>
                        <Select value={form.roomCount} onValueChange={(value) => setForm(prev => ({ ...prev, roomCount: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1+0">1+0 (Stüdyo)</SelectItem>
                            <SelectItem value="1+1">1+1</SelectItem>
                            <SelectItem value="2+1">2+1</SelectItem>
                            <SelectItem value="3+1">3+1</SelectItem>
                            <SelectItem value="4+1">4+1</SelectItem>
                            <SelectItem value="5+1">5+1</SelectItem>
                            <SelectItem value="6+1">6+1</SelectItem>
                            <SelectItem value="7+">7+ oda</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Bina Yaşı</Label>
                        <Select value={form.buildingAge} onValueChange={(value) => setForm(prev => ({ ...prev, buildingAge: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0 (Sıfır Bina)">0 (Sıfır Bina)</SelectItem>
                            <SelectItem value="1-5 yıl">1-5 yıl</SelectItem>
                            <SelectItem value="6-10 yıl">6-10 yıl</SelectItem>
                            <SelectItem value="11-15 yıl">11-15 yıl</SelectItem>
                            <SelectItem value="16-20 yıl">16-20 yıl</SelectItem>
                            <SelectItem value="21-25 yıl">21-25 yıl</SelectItem>
                            <SelectItem value="26-30 yıl">26-30 yıl</SelectItem>
                            <SelectItem value="31+ yıl">31+ yıl</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Bulunduğu Kat</Label>
                        <Select value={form.floor} onValueChange={(value) => setForm(prev => ({ ...prev, floor: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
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
                      </div>
                    </div>

                    {/* Isıtma Sistemi */}
                    <div className="space-y-2">
                      <Label>Isıtma</Label>
                      <Select value={form.heating} onValueChange={(value) => setForm(prev => ({ ...prev, heating: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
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
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-mvm-yellow hover:bg-mvm-yellow/90 text-black font-bold text-lg py-3 h-auto"
                  disabled={analysisMutation.isPending}
                >
                  {analysisMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Hesaplanıyor...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-5 h-5 mr-2" />
                      Hesapla
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>



          {/* Sonuç Bölümü */}
          <div className="space-y-6">
            {analysisMutation.isPending && (
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardContent className="p-6">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-blue-900 mb-2">AI Analiz Yapılıyor</h3>
                    <p className="text-blue-700">
                      Sahibinden.com'dan güncel veriler çekiliyor ve analiz ediliyor...
                    </p>
                    <p className="text-blue-600 text-sm mt-2">
                      Bu işlem 10-30 saniye sürebilir
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {result && result.error === 'emsal_bulunamadi' && (
              <Card className="border-2 border-orange-500 bg-orange-50">
                <CardHeader>
                  <CardTitle className="text-2xl text-orange-800 flex items-center gap-2">
                    <MapPin className="w-6 h-6" />
                    Emsal Bulunamadı
                  </CardTitle>
                  <CardDescription className="text-orange-700">
                    Bu mahalle için henüz fiyat verisi sistemimizde bulunmuyor
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <div className="bg-white rounded-lg p-6 shadow-lg mb-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">
                        {result.message}
                      </h3>
                      <p className="text-gray-600 mb-6">
                        Bu mülk için detaylı piyasa analizi ve doğru değerleme yapmak için 
                        uzman ekibimizle görüşmenizi öneriyoruz.
                      </p>
                      <Button 
                        onClick={() => window.location.href = 'tel:4446863'}
                        className="bg-green-600 hover:bg-green-700 text-white text-lg px-8 py-3"
                      >
                        Hemen Ara: 444 68 63
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {result && !result.error && (
              <>
                {/* Ana Değerleme Sonucu */}
                <Card className="border-2 border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="flex items-center text-2xl text-green-900">
                      <TrendingUp className="w-7 h-7 mr-3 text-green-600" />
                      Değerleme Sonucu
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center mb-6">
                      <div className="text-4xl font-bold text-green-900 mb-2">
                        {formatPrice(result.estimatedValue || 0)}
                      </div>
                      <div className="text-lg text-green-700">
                        {formatPrice(result.minValue || 0)} - {formatPrice(result.maxValue || 0)}
                      </div>
                      <div className="text-sm text-green-600 mt-2">
                        m² Başına: {formatPrice(result.pricePerSquareMeter || 0)}
                      </div>
                      <div className="text-xs text-green-500 mt-1 flex items-center">
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Veri Kaynağı: {result.dataSource}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-center mb-4">
                      <Badge className="bg-green-500 text-white px-4 py-2">
                        %{result.confidence} Güven Oranı
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Piyasa Faktörleri */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BarChart3 className="w-6 h-6 mr-2 text-mvm-yellow" />
                      Değerleme Faktörleri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex justify-between">
                        <span>Konum:</span>
                        <Badge variant="secondary">{result.factors?.location || 'Bilgi yok'}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Durum:</span>
                        <Badge variant="secondary">{result.factors?.condition || 'Bilgi yok'}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Olanaklar:</span>
                        <Badge variant="secondary">{result.factors?.amenities || 'Bilgi yok'}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Piyasa Talebi:</span>
                        <Badge variant="secondary">{result.factors?.marketDemand || 'Bilgi yok'}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Benzer İlanlar */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Home className="w-6 h-6 mr-2 text-mvm-yellow" />
                      Benzer İlanlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {result.comparables?.map((comp, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium">{comp.address}</div>
                            <div className="text-sm text-gray-600">
                              {comp.area}m² • {comp.rooms} • {comp.distance} uzakta
                            </div>
                            <div className="text-xs text-blue-600 flex items-center mt-1">
                              <ExternalLink className="w-3 h-3 mr-1" />
                              {comp.source}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-green-600">
                              {formatPrice(comp.price)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatPrice(comp.price / comp.area)}/m²
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Gerçek İlanlar Önizleme - Analiz Sonuçlarının Altında */}
                {realListings.length > 0 && (
                  <Card className="border-2 border-blue-200 bg-blue-50">
                    <CardHeader>
                      <CardTitle className="flex items-center text-2xl text-blue-900">
                        <ExternalLink className="w-7 h-7 mr-3 text-blue-600" />
                        Değerleme Yapılan Güncel İlanlar ({realListings.length} adet)
                      </CardTitle>
                      <p className="text-blue-700">
                        Bu değerleme, aşağıdaki gerçek Sahibinden.com ilanları kullanılarak yapılmıştır.
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {realListings.map((listing: any, index: number) => (
                          <div key={index} className="bg-white rounded-lg p-4 border hover:border-blue-300 transition-colors">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h4 className="font-semibold text-lg text-gray-900">{listing.title}</h4>
                                <p className="text-gray-600 text-sm mt-1">{listing.location}</p>
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {listing.area && (
                                    <Badge variant="secondary" className="text-xs">
                                      {listing.area}m²
                                    </Badge>
                                  )}
                                  {listing.rooms && (
                                    <Badge variant="secondary" className="text-xs">
                                      {listing.rooms}
                                    </Badge>
                                  )}
                                  {listing.buildingAge && (
                                    <Badge variant="secondary" className="text-xs">
                                      {listing.buildingAge}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-green-600">
                                  {formatPrice(listing.price)}
                                </div>
                                {listing.area && (
                                  <div className="text-sm text-gray-500">
                                    {formatPrice(listing.price / listing.area)}/m²
                                  </div>
                                )}
                                {listing.url && (
                                  <a
                                    href={listing.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center mt-2 text-blue-600 hover:text-blue-800 font-medium"
                                  >
                                    <ExternalLink className="w-4 h-4 mr-1" />
                                    Sahibinden.com'da Gör
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 p-3 bg-green-100 rounded-lg border-l-4 border-green-500">
                        <p className="text-green-800 text-sm font-medium">
                          ✅ Bu ilanlar şu anda Sahibinden.com'da aktif olan GERÇEK ilanlardan alınmıştır. 
                        </p>
                        <p className="text-green-700 text-xs mt-1">
                          Sahte veya örnek veri kullanılmamıştır. Tüm fiyatlar ve detaylar güncel ve gerçektir.
                          İletişime geçmek için "Sahibinden.com'da Gör" linklerini kullanabilirsiniz.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {!result && !analysisMutation.isPending && (
              <Card className="border-2 border-gray-200">
                <CardContent className="p-8 text-center">
                  <Calculator className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Değerleme Hazır</h3>
                  <p className="text-gray-600">
                    Formu doldurarak gayrimenkulünüzün değerlemesini başlatın
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* İletişim Bölümü */}
        <div className="mt-12">
          <div className="bg-white/95 backdrop-blur-md rounded-lg p-8 shadow-xl max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              Detaylı Değerleme ve Satış Desteği
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              Uzman danışmanlarımızdan ayrıntılı değerleme raporu alın ve satış sürecinizi hızlandırın
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="text-center p-6 border-2 border-mvm-yellow/20 rounded-lg bg-gradient-to-br from-mvm-yellow/5 to-transparent hover:border-mvm-yellow/40 transition-colors">
                <div className="w-20 h-20 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Calculator className="w-10 h-10 text-black" />
                </div>
                <h4 className="font-bold text-lg mb-3 text-gray-900">Profesyonel Değerleme</h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  Saha araştırması ile desteklenen detaylı değerleme raporu
                </p>
              </div>
              
              <div className="text-center p-6 border-2 border-mvm-yellow/20 rounded-lg bg-gradient-to-br from-mvm-yellow/5 to-transparent hover:border-mvm-yellow/40 transition-colors">
                <div className="w-20 h-20 bg-mvm-yellow rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Home className="w-10 h-10 text-black" />
                </div>
                <h4 className="font-bold text-lg mb-3 text-gray-900">Satış Danışmanlığı</h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  Gayrimenkulünüzü en iyi şartlarda satma stratejileri
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={() => window.open(`tel:${primaryPhone}`, '_self')}
                className="bg-green-600 hover:bg-green-700 text-white font-bold text-lg px-10 py-4 rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 min-w-[200px]"
              >
                <Phone className="w-6 h-6" />
                Hemen Ara
              </Button>
              
              <Button 
                onClick={() => window.open(`https://wa.me/${primaryPhone.replace(/[^0-9]/g, '')}`, '_blank')}
                className="bg-green-500 hover:bg-green-600 text-white font-bold text-lg px-10 py-4 rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 min-w-[200px]"
              >
                <MessageCircle className="w-6 h-6" />
                WhatsApp
              </Button>
              
              <Button 
                onClick={() => window.location.href = '/iletisim'}
                variant="outline"
                className="text-mvm-yellow border-2 border-mvm-yellow hover:bg-mvm-yellow hover:text-black font-bold text-lg px-10 py-4 rounded-xl flex items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 min-w-[200px]"
              >
                <Mail className="w-6 h-6" />
                İletişim Formu
              </Button>
            </div>
            
            <p className="text-gray-600 font-medium text-base mt-6 px-4 py-2 bg-gray-100 rounded-lg inline-block">
              Pazartesi - Cumartesi: 09:00 - 18:00 | Pazar: 10:00 - 16:00
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>

  );
}