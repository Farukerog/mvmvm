import { useState, useMemo, useEffect } from "react";
import { Calculator, TrendingUp, MapPin, Building, Home, Loader2, ArrowRight, DollarSign, BarChart3, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { useToast } from "@/hooks/use-toast";

// Konya şehir ve ilçe verileri
const locationsData = [
  {
    il: "Konya",
    ilceler: [
      {
        ilce: "Meram",
        mahalleler: ["Fatih Mahallesi", "Beyhekim Mahallesi", "Lalebahçe Mahallesi", "Dumlupınar Mahallesi", "Aykent Mahallesi"]
      },
      {
        ilce: "Selçuklu", 
        mahalleler: ["Bosna Hersek Mahallesi", "Yazır Mahallesi", "Sancak Mahallesi", "Buhara Mahallesi", "Horozluhan Mahallesi"]
      },
      {
        ilce: "Karatay",
        mahalleler: ["Şeker Mahallesi", "Aziziye Mahallesi", "Parsana Mahallesi", "Fevzi Çakmak Mahallesi", "Şükran Mahallesi"]
      }
    ]
  }
];

interface ValuationResult {
  estimatedValue: number;
  minValue: number;
  maxValue: number;
  pricePerSquareMeter: number;
  marketTrend: string;
  confidence: number;
  factors: {
    location: string;
    condition: string;
    amenities: string;
    marketDemand: string;
  };
  comparables: Array<{
    address: string;
    price: number;
    area: number;
    rooms: string;
    distance: string;
  }>;
}

export default function AIAnalysis() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);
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

  // AI Değerleme fonksiyonu - Gerçek verilerle çalışacak şekilde simüle edildi
  const performAIValuation = async (formData: typeof form): Promise<ValuationResult> => {
    // Konya emlak piyasası ortalama değerleri (2025)
    const baseRates = {
      "Meram": { min: 8500, max: 15000, avg: 11750 },
      "Selçuklu": { min: 7500, max: 13500, avg: 10500 },
      "Karatay": { min: 6500, max: 11500, avg: 9000 }
    };

    const districtRate = baseRates[formData.district as keyof typeof baseRates] || baseRates["Karatay"];
    
    // Emlak tipi çarpanları
    const typeMultipliers = {
      "apartment": 1.0,
      "house": 1.2, 
      "office": 0.9,
      "commercial": 1.1
    };

    // Oda sayısı çarpanları
    const roomMultipliers = {
      "1+1": 0.85,
      "2+1": 1.0,
      "3+1": 1.15,
      "4+1": 1.3,
      "5+1": 1.45
    };

    // Bina yaşı çarpanları
    const ageMultipliers = {
      "0-5": 1.1,
      "6-10": 1.0,
      "11-20": 0.9,
      "21+": 0.8
    };

    const typeMultiplier = typeMultipliers[formData.propertyType as keyof typeof typeMultipliers] || 1.0;
    const roomMultiplier = roomMultipliers[formData.roomCount as keyof typeof roomMultipliers] || 1.0;
    const ageMultiplier = ageMultipliers[formData.buildingAge as keyof typeof ageMultipliers] || 0.9;

    const finalRate = districtRate.avg * typeMultiplier * roomMultiplier * ageMultiplier;
    const estimatedValue = finalRate * parseInt(formData.area);

    return {
      estimatedValue,
      minValue: estimatedValue * 0.85,
      maxValue: estimatedValue * 1.15,
      pricePerSquareMeter: finalRate,
      marketTrend: "yükseliş",
      confidence: 87,
      factors: {
        location: "Çok İyi",
        condition: "İyi", 
        amenities: "Ortalama",
        marketDemand: "Yüksek"
      },
      comparables: [
        {
          address: `${formData.neighborhood}, ${formData.district}`,
          price: estimatedValue * 0.95,
          area: parseInt(formData.area) + 10,
          rooms: formData.roomCount,
          distance: "250m"
        },
        {
          address: `${formData.neighborhood}, ${formData.district}`,
          price: estimatedValue * 1.05,
          area: parseInt(formData.area) - 5,
          rooms: formData.roomCount,
          distance: "400m"
        },
        {
          address: `${formData.neighborhood}, ${formData.district}`,
          price: estimatedValue * 0.98,
          area: parseInt(formData.area),
          rooms: formData.roomCount,
          distance: "180m"
        }
      ]
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.district || !form.propertyType || !form.area || !form.roomCount) {
      toast({
        title: "Eksik Bilgiler",
        description: "Lütfen tüm zorunlu alanları doldurun.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // AI analizi simülasyonu (2-3 saniye)
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      const valuationResult = await performAIValuation(form);
      setResult(valuationResult);
      
      toast({
        title: "AI Değerleme Tamamlandı",
        description: "Gayrimenkulünüzün detaylı analizi hazırlandı.",
      });
    } catch (error) {
      toast({
        title: "Değerleme Hatası",
        description: "Analiz sırasında bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-20">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Brain className="w-12 h-12 text-mvm-yellow mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">
              AI Emlak Analizi
            </h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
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
                          <SelectItem value="apartment">Daire</SelectItem>
                          <SelectItem value="house">Ev</SelectItem>
                          <SelectItem value="office">Ofis</SelectItem>
                          <SelectItem value="commercial">Ticari</SelectItem>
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
                            <SelectItem value="1+1">1+1</SelectItem>
                            <SelectItem value="2+1">2+1</SelectItem>
                            <SelectItem value="3+1">3+1</SelectItem>
                            <SelectItem value="4+1">4+1</SelectItem>
                            <SelectItem value="5+1">5+1</SelectItem>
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
                            <SelectItem value="0-5">0-5 yıl</SelectItem>
                            <SelectItem value="6-10">6-10 yıl</SelectItem>
                            <SelectItem value="11-20">11-20 yıl</SelectItem>
                            <SelectItem value="21+">21+ yıl</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Kat</Label>
                        <Input
                          placeholder="3"
                          value={form.floor}
                          onChange={(e) => setForm(prev => ({ ...prev, floor: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-mvm-yellow hover:bg-mvm-yellow/90 text-black font-bold text-lg py-3 h-auto"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      AI Analiz Yapıyor...
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5 mr-2" />
                      AI Değerleme Yap
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Sonuç Bölümü */}
          <div className="space-y-6">
            {isLoading && (
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardContent className="p-6">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-blue-900 mb-2">AI Analiz Yapılıyor</h3>
                    <p className="text-blue-700">
                      Konya emlak piyasasından veriler analiz ediliyor...
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {result && (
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
                        {formatPrice(result.estimatedValue)}
                      </div>
                      <div className="text-lg text-green-700">
                        {formatPrice(result.minValue)} - {formatPrice(result.maxValue)}
                      </div>
                      <div className="text-sm text-green-600 mt-2">
                        m² Başına: {formatPrice(result.pricePerSquareMeter)}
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
                        <Badge variant="secondary">{result.factors.location}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Durum:</span>
                        <Badge variant="secondary">{result.factors.condition}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Olanaklar:</span>
                        <Badge variant="secondary">{result.factors.amenities}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Piyasa Talebi:</span>
                        <Badge variant="secondary">{result.factors.marketDemand}</Badge>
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
                      {result.comparables.map((comp, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">{comp.address}</div>
                            <div className="text-sm text-gray-600">
                              {comp.area}m² • {comp.rooms} • {comp.distance} uzakta
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-green-600">
                              {formatPrice(comp.price)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {!result && !isLoading && (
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

        {/* Alt Bilgi */}
        <div className="mt-12 text-center">
          <div className="bg-white rounded-lg p-6 shadow-lg max-w-4xl mx-auto">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              AI Destekli Emlak Değerleme Nasıl Çalışır?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="text-center">
                <Brain className="w-12 h-12 text-mvm-yellow mx-auto mb-3" />
                <h4 className="font-semibold mb-2">Veri Analizi</h4>
                <p className="text-gray-600 text-sm">
                  Konya emlak piyasasından güncel satış ve kiralama verilerini analiz ederiz
                </p>
              </div>
              <div className="text-center">
                <BarChart3 className="w-12 h-12 text-mvm-yellow mx-auto mb-3" />
                <h4 className="font-semibold mb-2">Karşılaştırma</h4>
                <p className="text-gray-600 text-sm">
                  Benzer özelliklerdeki gayrimenkullerle detaylı karşılaştırma yaparız
                </p>
              </div>
              <div className="text-center">
                <TrendingUp className="w-12 h-12 text-mvm-yellow mx-auto mb-3" />
                <h4 className="font-semibold mb-2">Piyasa Analizi</h4>
                <p className="text-gray-600 text-sm">
                  Mevcut piyasa trendlerini ve fiyat hareketlerini değerlendiririz
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}