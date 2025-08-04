import { useState, useMemo } from "react";
import { Calculator, TrendingUp, FileText, CheckCircle, AlertCircle, Loader2, ChevronDown, ExternalLink, Home, Crown } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/language-context";
import locationsData from "@/data/locations.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AdvertisementBanner from "@/components/advertisement-banner";

export default function EkspertizPage() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [result, setResult] = useState<any>(null);
  const [showListings, setShowListings] = useState(false);
  const [form, setForm] = useState({
    city: "",
    district: "",
    neighborhood: "",
    propertyType: "",
    area: "",
    roomCount: "",
    buildingAge: "",
    floor: "",
    heating: "",
  });

  // Get available districts for selected city
  const availableDistricts = useMemo(() => {
    if (!form.city) return [];
    const selectedCity = locationsData.find(city => city.il.toLowerCase() === form.city.toLowerCase());
    return selectedCity ? selectedCity.ilceler : [];
  }, [form.city]);

  // Get available neighborhoods for selected district
  const availableNeighborhoods = useMemo(() => {
    if (!form.district) return [];
    const selectedDistrict = availableDistricts.find(district => district.ilce === form.district);
    return selectedDistrict ? selectedDistrict.mahalleler : [];
  }, [form.district, availableDistricts]);

  // Reset district and neighborhood when city changes
  const handleCityChange = (value: string) => {
    setForm(prev => ({ ...prev, city: value, district: "", neighborhood: "" }));
  };

  // Reset neighborhood when district changes
  const handleDistrictChange = (value: string) => {
    setForm(prev => ({ ...prev, district: value, neighborhood: "" }));
  };

  // Clean neighborhood name by removing "Mahallesi" and "Köyü" suffixes
  const cleanNeighborhoodName = (name: string) => {
    return name
      .replace(/\s+Mahallesi\s*$/i, '')
      .replace(/\s+Köyü\s*$/i, '')
      .trim();
  };



  const valuationMutation = useMutation({
    mutationFn: async (formData: typeof form) => {
      const location = `${formData.city}, ${formData.district}, ${formData.neighborhood}`.replace(/,\s*,/g, ',').replace(/^,|,$/g, '');
      const res = await apiRequest("POST", "/api/valuation", {
        location,
        propertyType: formData.propertyType,
        area: formData.area,
        roomCount: formData.roomCount,
        buildingAge: formData.buildingAge,
        floor: formData.floor,
        heating: formData.heating,
        features: []
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "AI Değerleme Tamamlandı",
        description: "Gayrimenkulünüzün detaylı değerleme raporu hazırlandı.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Değerleme Hatası",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.city || !form.propertyType || !form.area || !form.roomCount) {
      toast({
        title: "Eksik Bilgiler",
        description: "Lütfen şehir, gayrimenkul tipi, alan ve oda sayısını doldurun.",
        variant: "destructive",
      });
      return;
    }

    valuationMutation.mutate(form);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Header reklam alanı */}
      <div className="w-full bg-slate-50 py-4">
        <div className="max-w-7xl mx-auto px-4">
          <AdvertisementBanner position="header" page="ekspertiz" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Ana İçerik */}
          <div className="flex-1">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-secondary mb-4">
                {t('aiValuation')}
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                {t('aiValuationDesc')}
              </p>
            </div>

        <Tabs defaultValue="free" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-16 bg-white shadow-lg rounded-xl border-2 border-gray-200">
            <TabsTrigger 
              value="free" 
              className="text-lg font-bold py-4 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
            >
              🆓 {t('freeValuation')}
            </TabsTrigger>
            <TabsTrigger 
              value="premium" 
              className="text-lg font-bold py-4 data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-orange-500 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-200"
            >
              👑 {t('professionalReport')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="free">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Form */}
              <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center text-xl">
                        <Calculator className="w-6 h-6 mr-3 text-green-600" />
                        {t('freeAiValuation')}
                      </CardTitle>
                      <CardDescription className="mt-2 text-gray-600">
                        {t('freeAiValuationDesc')}
                      </CardDescription>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg animate-pulse">
                      {t('free')}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">{t('city')}</Label>
                        <Select value={form.city} onValueChange={handleCityChange}>
                          <SelectTrigger>
                            <SelectValue placeholder={t('selectCity')} />
                          </SelectTrigger>
                          <SelectContent className="max-h-60 overflow-y-auto">
                            {locationsData.map((city) => (
                              <SelectItem key={city.il} value={city.il}>
                                {city.il}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="district">{t('district')}</Label>
                        <Select 
                          value={form.district} 
                          onValueChange={handleDistrictChange}
                          disabled={!form.city}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={form.city ? t('selectDistrict') : t('firstSelectCity')} />
                          </SelectTrigger>
                          <SelectContent className="max-h-60 overflow-y-auto">
                            {availableDistricts.map((district) => (
                              <SelectItem key={district.ilce} value={district.ilce}>
                                {district.ilce}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="neighborhood">{t('neighborhood')}</Label>
                        <Select 
                          value={form.neighborhood} 
                          onValueChange={(value) => setForm(prev => ({ ...prev, neighborhood: value }))}
                          disabled={!form.district}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={form.district ? t('selectNeighborhood') : t('firstSelectDistrict')} />
                          </SelectTrigger>
                          <SelectContent className="max-h-60 overflow-y-auto">
                            {availableNeighborhoods.map((neighborhood) => (
                              <SelectItem key={neighborhood} value={neighborhood}>
                                {cleanNeighborhoodName(neighborhood)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>{t('propertyType')}</Label>
                      <Select value={form.propertyType} onValueChange={(value) => setForm(prev => ({ ...prev, propertyType: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('select')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="apartment">{t('apartment')}</SelectItem>
                          <SelectItem value="villa">{t('villa')}</SelectItem>
                          <SelectItem value="office">{t('office')}</SelectItem>
                          <SelectItem value="commercial">{t('commercial')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="area">{t('area')}</Label>
                        <Input
                          id="area"
                          placeholder="120"
                          value={form.area}
                          onChange={(e) => setForm(prev => ({ ...prev, area: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t('roomCount')}</Label>
                        <Select value={form.roomCount} onValueChange={(value) => setForm(prev => ({ ...prev, roomCount: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder={t('select')} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Stüdyo (1+0)">Stüdyo (1+0)</SelectItem>
                            <SelectItem value="1+1">1+1</SelectItem>
                            <SelectItem value="1.5+1">1.5+1</SelectItem>
                            <SelectItem value="2+0">2+0</SelectItem>
                            <SelectItem value="2+1">2+1</SelectItem>
                            <SelectItem value="2.5+1">2.5+1</SelectItem>
                            <SelectItem value="2+2">2+2</SelectItem>
                            <SelectItem value="3+0">3+0</SelectItem>
                            <SelectItem value="3+1">3+1</SelectItem>
                            <SelectItem value="3.5+1">3.5+1</SelectItem>
                            <SelectItem value="3+2">3+2</SelectItem>
                            <SelectItem value="3+3">3+3</SelectItem>
                            <SelectItem value="4+0">4+0</SelectItem>
                            <SelectItem value="4+1">4+1</SelectItem>
                            <SelectItem value="4.5+1">4.5+1</SelectItem>
                            <SelectItem value="4.5+2">4.5+2</SelectItem>
                            <SelectItem value="4+2">4+2</SelectItem>
                            <SelectItem value="4+3">4+3</SelectItem>
                            <SelectItem value="4+4">4+4</SelectItem>
                            <SelectItem value="5+1">5+1</SelectItem>
                            <SelectItem value="5.5+1">5.5+1</SelectItem>
                            <SelectItem value="5+2">5+2</SelectItem>
                            <SelectItem value="5+3">5+3</SelectItem>
                            <SelectItem value="5+4">5+4</SelectItem>
                            <SelectItem value="6+1">6+1</SelectItem>
                            <SelectItem value="6+2">6+2</SelectItem>
                            <SelectItem value="6.5+1">6.5+1</SelectItem>
                            <SelectItem value="6+3">6+3</SelectItem>
                            <SelectItem value="6+4">6+4</SelectItem>
                            <SelectItem value="7+1">7+1</SelectItem>
                            <SelectItem value="7+2">7+2</SelectItem>
                            <SelectItem value="7+3">7+3</SelectItem>
                            <SelectItem value="8+1">8+1</SelectItem>
                            <SelectItem value="8+2">8+2</SelectItem>
                            <SelectItem value="8+3">8+3</SelectItem>
                            <SelectItem value="8+4">8+4</SelectItem>
                            <SelectItem value="9+1">9+1</SelectItem>
                            <SelectItem value="9+2">9+2</SelectItem>
                            <SelectItem value="9+3">9+3</SelectItem>
                            <SelectItem value="9+4">9+4</SelectItem>
                            <SelectItem value="9+5">9+5</SelectItem>
                            <SelectItem value="9+6">9+6</SelectItem>
                            <SelectItem value="10+1">10+1</SelectItem>
                            <SelectItem value="10+2">10+2</SelectItem>
                            <SelectItem value="10 Üzeri">10 Üzeri</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="buildingAge">Bina Yaşı</Label>
                        <Input
                          id="buildingAge"
                          placeholder="5"
                          value={form.buildingAge}
                          onChange={(e) => setForm(prev => ({ ...prev, buildingAge: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="floor">Kat</Label>
                        <Input
                          id="floor"
                          placeholder="3"
                          value={form.floor}
                          onChange={(e) => setForm(prev => ({ ...prev, floor: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="heating">Isıtma Türü (Opsiyonel)</Label>
                      <Select value={form.heating} onValueChange={(value) => setForm(prev => ({ ...prev, heating: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Isıtma türü seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yok">Yok</SelectItem>
                          <SelectItem value="soba">Soba</SelectItem>
                          <SelectItem value="doğalgaz-sobası">Doğalgaz Sobası</SelectItem>
                          <SelectItem value="kat-kaloriferi">Kat Kaloriferi</SelectItem>
                          <SelectItem value="merkezi">Merkezi</SelectItem>
                          <SelectItem value="merkezi-pay-ölçer">Merkezi (Pay Ölçer)</SelectItem>
                          <SelectItem value="kombi-doğalgaz">Kombi (Doğalgaz)</SelectItem>
                          <SelectItem value="kombi-elektrik">Kombi (Elektrik)</SelectItem>
                          <SelectItem value="yerden-ısıtma">Yerden Isıtma</SelectItem>
                          <SelectItem value="klima">Klima</SelectItem>
                          <SelectItem value="fancoil-ünitesi">Fancoil Ünitesi</SelectItem>
                          <SelectItem value="güneş-enerjisi">Güneş Enerjisi</SelectItem>
                          <SelectItem value="elektrikli-radyatör">Elektrikli Radyatör</SelectItem>
                          <SelectItem value="jeotermal">Jeotermal</SelectItem>
                          <SelectItem value="şömine">Şömine</SelectItem>
                          <SelectItem value="vrv">VRV</SelectItem>
                          <SelectItem value="ısı-pompası">Isı Pompası</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="pt-4">
                      <Button 
                        type="submit" 
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg shadow-lg" 
                        size="lg"
                        disabled={valuationMutation.isPending}
                      >
                        {valuationMutation.isPending ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            {t('analyzing')}
                          </>
                        ) : (
                          <>
                            <Calculator className="w-5 h-5 mr-2" />
                            🏠 {t('startValuation')}
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Result */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                    Değerleme Sonucu
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {valuationMutation.isPending ? (
                    <div className="text-center p-12">
                      <Loader2 className="w-16 h-16 mx-auto mb-4 text-primary animate-spin" />
                      <h3 className="text-lg font-semibold text-secondary mb-2">AI Analiz Yapıyor</h3>
                      <p className="text-slate-600">Gayrimenkulünüz için detaylı piyasa analizi hazırlanıyor...</p>
                    </div>
                  ) : result ? (
                    <div className="space-y-6">
                      <div className="text-center p-6 bg-gradient-to-r from-success/10 to-primary/10 rounded-xl">
                        <h3 className="text-3xl font-bold text-success mb-2">
                          {formatPrice(result.estimatedValue)}
                        </h3>
                        <p className="text-slate-600 mb-2">Tahmini Piyasa Değeri</p>
                        <div className="text-sm text-slate-500 mb-6">
                          {formatPrice(result.minValue)} - {formatPrice(result.maxValue)}
                        </div>
                        
                        {/* Profesyonel Rapor Yazısı */}
                        <div className="mb-6 text-center">
                          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg inline-flex items-center mb-3">
                            👑 Profesyonel Rapor
                            <span className="ml-2 bg-white bg-opacity-20 px-2 py-1 rounded-full text-sm">VIP</span>
                          </div>
                          <p className="text-sm text-slate-600">
                            Detaylı analiz ve kesin fiyat bilgisi için profesyonel raporlarımızı inceleyin
                          </p>
                        </div>
                        
                        {/* Profesyonel Report Buttons - Alt Alta */}
                        <div className="space-y-3">
                          <div className="relative group">
                            <Button 
                              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-lg py-4 shadow-lg hover:shadow-xl transition-all duration-200"
                              size="lg"
                              onClick={() => {
                                const params = new URLSearchParams({
                                  type: 'professional',
                                  value: result.estimatedValue.toString(),
                                  location: `${form.city}, ${form.district}, ${form.neighborhood}`,
                                  propertyType: form.propertyType,
                                  area: form.area,
                                  roomCount: form.roomCount
                                });
                                window.location.href = `/property-details-form?${params.toString()}`;
                              }}
                            >
                              <Crown className="w-5 h-5 mr-3" />
                              Profesyonel Rapor - 299 TL
                            </Button>
                            {/* Hover Tooltip */}
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 w-80">
                              <div className="font-semibold mb-2">Profesyonel Ekspertiz Raporu</div>
                              <ul className="space-y-1 text-xs">
                                <li>• Detaylı piyasa analizi ve karşılaştırma</li>
                                <li>• Profesyonel ekspertiz değerlendirmesi</li>
                                <li>• Yapı ve konum analizi</li>
                                <li>• Yasal durum kontrolü</li>
                                <li>• Yatırım tavsiyeleri</li>
                                <li>• Detaylı fotoğraf analizi</li>
                                <li>• Gelecek değer projeksiyonu</li>
                                <li>• PDF rapor formatında teslim</li>
                              </ul>
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                            </div>
                          </div>
                          
                          <div className="relative group">
                            <Button 
                              className="w-full bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white font-bold text-lg py-4 shadow-lg hover:shadow-xl transition-all duration-200"
                              size="lg"
                              onClick={() => {
                                const params = new URLSearchParams({
                                  type: 'full-price',
                                  value: result.estimatedValue.toString(),
                                  location: `${form.city}, ${form.district}, ${form.neighborhood}`,
                                  propertyType: form.propertyType,
                                  area: form.area,
                                  roomCount: form.roomCount
                                });
                                window.location.href = `/property-details-form?${params.toString()}`;
                              }}
                            >
                              <FileText className="w-5 h-5 mr-3" />
                              Tam Fiyatını Öğren - 99 TL
                            </Button>
                            {/* Hover Tooltip */}
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 w-72">
                              <div className="font-semibold mb-2">Tam Fiyat Analizi</div>
                              <ul className="space-y-1 text-xs">
                                <li>• Kesin piyasa değeri hesaplaması</li>
                                <li>• Temel piyasa karşılaştırması</li>
                                <li>• Hızlı değerleme analizi</li>
                                <li>• Güncel fiyat bilgileri</li>
                                <li>• Özet rapor formatı</li>
                                <li>• Anında sonuç</li>
                              </ul>
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-slate-50 rounded-lg">
                          <div className="text-xl font-bold text-primary">%{result.confidence}</div>
                          <div className="text-sm text-slate-600">Güven Oranı</div>
                        </div>
                        <div className="text-center p-4 bg-slate-50 rounded-lg">
                          <div className="text-xl font-bold text-secondary">{result.marketTrend}</div>
                          <div className="text-sm text-slate-600">Piyasa Trendi</div>
                        </div>
                      </div>

                      {/* Market Data Section */}
                      {(result as any).marketData && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-center mb-3">
                            <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                            <span className="font-medium text-green-800">Emsal Piyasa Verileri</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-green-600">Ortalama m² Fiyatı:</span>
                              <p className="font-semibold text-green-800">
                                {Math.round((result as any).marketData.averagePrice).toLocaleString('tr-TR')} TL/m²
                              </p>
                            </div>
                            <div>
                              <span className="text-green-600">Analiz Edilen İlan:</span>
                              <p className="font-semibold text-green-800">
                                {(result as any).marketData.sampleSize} adet
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-green-600 mt-2">
                            📊 {(result as any).marketData.source}
                          </p>
                          
                          {/* Collapsible Listings */}
                          {(result as any).marketData.listings && (
                            <Collapsible open={showListings} onOpenChange={setShowListings}>
                              <CollapsibleTrigger asChild>
                                <Button variant="ghost" className="w-full justify-between mt-3 text-green-700">
                                  <span>Analiz Edilen İlanları Görüntüle</span>
                                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showListings ? 'rotate-180' : ''}`} />
                                </Button>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="space-y-2 mt-2">
                                {(result as any).marketData.listings.map((listing: any, index: number) => (
                                  <div key={index} className="bg-white border border-green-200 rounded p-3 text-sm">
                                    <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-medium text-green-800 flex-1">{listing.title}</h4>
                                      <ExternalLink className="h-3 w-3 text-green-600 ml-2 cursor-pointer" />
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-xs text-green-600">
                                      <div>
                                        <span>Fiyat: </span>
                                        <span className="font-semibold">{formatPrice(listing.price)}</span>
                                      </div>
                                      <div>
                                        <span>Alan: </span>
                                        <span className="font-semibold">{listing.area} m²</span>
                                      </div>
                                      <div>
                                        <span>m² Fiyatı: </span>
                                        <span className="font-semibold">{listing.pricePerM2.toLocaleString('tr-TR')} TL</span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </CollapsibleContent>
                            </Collapsible>
                          )}
                        </div>
                      )}

                      {/* TKGM Parcel Data Section */}
                      {(result as any).parcelData && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <div className="flex items-center mb-3">
                            <Home className="w-5 h-5 text-blue-600 mr-2" />
                            <span className="font-medium text-blue-800">TKGM Parsel Bilgileri</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-blue-600">Satış Yoğunluğu:</span>
                              <p className="font-semibold text-blue-800">
                                %{(result as any).parcelData.salesDensity}
                              </p>
                            </div>
                            <div>
                              <span className="text-blue-600">İmar Durumu:</span>
                              <p className="font-semibold text-blue-800">
                                {(result as any).parcelData.zoneType}
                              </p>
                            </div>
                            <div>
                              <span className="text-blue-600">Gelişim Potansiyeli:</span>
                              <p className="font-semibold text-blue-800">
                                {(result as any).parcelData.developmentPotential}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-blue-600 mt-2">
                            🏛️ {(result as any).parcelData.source}
                          </p>
                        </div>
                      )}

                      <div className="space-y-4">
                        <h4 className="font-semibold text-secondary">AI Analizi</h4>
                        <p className="text-slate-700 leading-relaxed">{result.analysis}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <h5 className="font-medium text-secondary">Konum Analizi</h5>
                          <p className="text-sm text-slate-600">{result.factors.location}</p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="font-medium text-secondary">Büyüklük Analizi</h5>
                          <p className="text-sm text-slate-600">{result.factors.size}</p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="font-medium text-secondary">Durum Analizi</h5>
                          <p className="text-sm text-slate-600">{result.factors.condition}</p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="font-medium text-secondary">Piyasa Analizi</h5>
                          <p className="text-sm text-slate-600">{result.factors.market}</p>
                        </div>
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center mb-3">
                          <CheckCircle className="w-5 h-5 text-blue-600 mr-2" />
                          <span className="font-medium text-blue-800">AI Önerileri</span>
                        </div>
                        <ul className="space-y-2">
                          {result.recommendations.map((recommendation: string, index: number) => (
                            <li key={index} className="text-blue-700 text-sm flex items-start">
                              <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              {recommendation}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calculator className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">
                        AI değerleme için formu doldurun
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="premium">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-accent" />
                  Profesyonel Detaylı Ekspertiz Raporu
                </CardTitle>
                <CardDescription>
                  Profesyonel değerleme uzmanları tarafından hazırlanan detaylı rapor
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-bold text-secondary mb-4">Profesyonel Rapor İçeriği</h3>
                    <ul className="space-y-3">
                      {[
                        "Detaylı piyasa analizi",
                        "Bölgesel karşılaştırma",
                        "Yatırım potansiyeli değerlendirmesi",
                        "Satış stratejisi önerileri",
                        "Foto-analiz ve 3D değerlendirme",
                        "Yasal durum kontrolü",
                        "Fiyat artış tahmini (5 yıllık)"
                      ].map((item, index) => (
                        <li key={index} className="flex items-center">
                          <CheckCircle className="w-4 h-4 text-success mr-3" />
                          <span className="text-slate-600">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-xl border border-amber-200">
                      <h4 className="text-xl font-bold text-secondary mb-2">Profesyonel Rapor</h4>
                      <p className="text-3xl font-bold text-accent mb-4">₺299</p>
                      <p className="text-sm text-slate-600 mb-6">
                        Profesyonel ekspertiz raporu 2-3 iş günü içinde hazırlanır
                      </p>
                      <Button 
                        className="w-full bg-accent hover:bg-amber-600" 
                        size="lg"
                        onClick={() => window.location.href = '/property-details-form?type=professional'}
                      >
                        Profesyonel Rapor Sipariş Et
                      </Button>
                    </div>

                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h5 className="font-medium text-slate-700 mb-2">Neden Profesyonel?</h5>
                      <p className="text-sm text-slate-600">
                        Ücretsiz değerleme genel piyasa verilerine dayalıyken, 
                        profesyonel rapor mülkünüzün özel durumunu ve tüm faktörleri göz önünde bulundurur.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="premium">
            <div className="text-center">
              <Card className="border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 shadow-xl">
                <CardHeader className="pb-6">
                  <div className="text-center">
                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-4 rounded-full font-bold text-2xl shadow-lg inline-flex items-center mb-4">
                      👑 Profesyonel Rapor Seçenekleri
                      <span className="ml-3 bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">VIP</span>
                    </div>
                    <CardDescription className="text-lg text-gray-600">
                      Profesyonel ekspertiz raporları ile gayrimenkulünüzün tam değerini öğrenin
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Profesyonel Rapor */}
                    <div className="relative group">
                      <div className="bg-white border-2 border-amber-300 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                        <div className="text-center mb-4">
                          <Crown className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                          <h3 className="text-xl font-bold text-amber-700 mb-2">Profesyonel Rapor</h3>
                          <div className="text-3xl font-bold text-amber-600 mb-2">299 TL</div>
                          <p className="text-sm text-gray-600">Kapsamlı ekspertiz analizi</p>
                        </div>
                        <ul className="space-y-2 text-sm text-gray-700 mb-6">
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Detaylı piyasa analizi</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Profesyonel ekspertiz değerlendirmesi</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Yapı ve konum analizi</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Yasal durum kontrolü</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Yatırım tavsiyeleri</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> PDF rapor formatı</li>
                        </ul>
                        <Button 
                          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold py-3"
                          onClick={() => window.location.href = '/property-details-form?type=professional'}
                        >
                          Profesyonel Rapor Al
                        </Button>
                      </div>
                    </div>

                    {/* Tam Fiyat Raporu */}
                    <div className="relative group">
                      <div className="bg-white border-2 border-emerald-300 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                        <div className="text-center mb-4">
                          <FileText className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                          <h3 className="text-xl font-bold text-emerald-700 mb-2">Tam Fiyat Analizi</h3>
                          <div className="text-3xl font-bold text-emerald-600 mb-2">99 TL</div>
                          <p className="text-sm text-gray-600">Hızlı ve kesin değerleme</p>
                        </div>
                        <ul className="space-y-2 text-sm text-gray-700 mb-6">
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Kesin piyasa değeri</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Temel karşılaştırma</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Hızlı değerleme</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Güncel fiyat bilgileri</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Özet rapor formatı</li>
                          <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Anında sonuç</li>
                        </ul>
                        <Button 
                          className="w-full bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white font-bold py-3"
                          onClick={() => window.location.href = '/property-details-form?type=full-price'}
                        >
                          Tam Fiyat Öğren
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                    <p className="text-blue-800 font-medium">
                      💡 İpucu: Önce ücretsiz değerleme yaparak tahmini değeri öğrenebilir, 
                      ardından detaylı rapor için profesyonel seçenekleri değerlendirebilirsiniz.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Additional Info */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <Calculator className="w-12 h-12 text-success mx-auto mb-4" />
              <h3 className="font-bold text-secondary mb-2">AI Destekli</h3>
              <p className="text-sm text-slate-600">
                En güncel piyasa verileri ve yapay zeka algoritmaları
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-bold text-secondary mb-2">Güncel Veriler</h3>
              <p className="text-sm text-slate-600">
                Anlık piyasa verileri ve trend analizleri
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="font-bold text-secondary mb-2">Detaylı Rapor</h3>
              <p className="text-sm text-slate-600">
                Profesyonel ekspertiz ve yatırım tavsiyeleri
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Sağ Sidebar - Reklam Alanları */}
      <div className="flex flex-col lg:flex-row gap-6 mt-12">
        <div className="flex-1">
          {/* Sol boşluk */}
        </div>
        <div className="w-80 space-y-6">
            {/* Değerleme Hizmetleri Reklamı */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-800 mb-3">Profesyonel Değerleme</h3>
              <p className="text-sm text-blue-600 mb-4">Lisanslı değerleme uzmanları ile detaylı rapor</p>
              <AdvertisementBanner position="sidebar" page="ekspertiz" />
            </div>

            {/* Kredi Danışmanlığı Reklamı */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
              <h3 className="text-lg font-semibold text-green-800 mb-3">Konut Kredisi</h3>
              <p className="text-sm text-green-600 mb-4">En uygun kredi seçeneklerini keşfedin</p>
              <AdvertisementBanner position="sidebar-credit" page="ekspertiz" />
            </div>

            {/* Emlak Sigorta Reklamı */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
              <h3 className="text-lg font-semibold text-purple-800 mb-3">Emlak Sigortası</h3>
              <p className="text-sm text-purple-600 mb-4">DASK ve konut sigortası fırsatları</p>
              <AdvertisementBanner position="sidebar-insurance" page="ekspertiz" />
            </div>

            {/* Değerleme İpuçları */}
            <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Değerleme İpuçları</h3>
              <div className="space-y-3 text-sm text-slate-600">
                <p>• Konum faktörü en önemli etkendir</p>
                <p>• Yapı kalitesi değeri etkiler</p>
                <p>• Çevresel faktörleri göz önünde bulundurun</p>
                <p>• Piyasa trendlerini takip edin</p>
                <p>• Profesyonel ekspertiz yaptırın</p>
              </div>
            </div>
          </div>
        </div>

        {/* İçerik altı reklam alanı */}
        <div className="mt-12">
          <AdvertisementBanner position="bottom-content" page="ekspertiz" />
        </div>
      </div>
      </div>

      <Footer />
    </div>
  );
}
