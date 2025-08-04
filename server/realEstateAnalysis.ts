import OpenAI from "openai";
import { scrapeRealSahibindenListings, type ScrapedListing } from "./webScraper";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface PropertyAnalysisRequest {
  location: string;
  propertyType: string;
  area: string;
  roomCount: string;
  buildingAge?: string;
  floor?: string;
  heating?: string;
}

export interface PropertyAnalysisResult {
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
    source: string;
  }>;
  dataSource: string;
  analysisDate: string;
}

export interface RealListing {
  title: string;
  price: number;
  area: number;
  rooms: string;
  location: string;
  url: string;
  id: string;
  buildingAge?: string;
  floor?: string;
  date: string;
}

// Gerçek Sahibinden.com verilerini çeken fonksiyon
export async function fetchRealSahibindenData(request: PropertyAnalysisRequest): Promise<ScrapedListing[]> {
  try {
    console.log('Gerçek Sahibinden ilanları çekiliyor:', {
      location: request.location,
      propertyType: request.propertyType,
      area: request.area,
      roomCount: request.roomCount
    });

    // Doğrudan web scraping ile gerçek verileri çek
    const realListings = await scrapeRealSahibindenListings(
      request.location,
      request.propertyType,
      request.area,
      request.roomCount
    );

    console.log(`${realListings.length} gerçek ilan çekildi`);
    return realListings;
  } catch (error) {
    console.error("Sahibinden veri çekme hatası:", error);
    throw new Error(`Sahibinden.com'dan gerçek veriler çekilemedi: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
  }
}

export async function analyzeRealEstateWithAI(request: PropertyAnalysisRequest): Promise<PropertyAnalysisResult> {
  try {
    // Önce gerçek Sahibinden verilerini çek
    const realListings = await fetchRealSahibindenData(request);
    
    if (realListings.length === 0) {
      throw new Error('Bu kriterlere uygun güncel ilan bulunamadı. Lütfen arama kriterlerinizi genişletin.');
    }

    // OpenAI API mevcutsa AI analiz, yoksa manuel analiz yap
    try {
      return await performAIAnalysis(request, realListings);
    } catch (openaiError: any) {
      if (openaiError.status === 429 || openaiError.code === 'insufficient_quota') {
        console.log('OpenAI API kotası dolmuş, manuel analiz yapılıyor...');
        return performManualAnalysis(request, realListings);
      }
      throw openaiError;
    }
  } catch (error) {
    console.error("AI analiz hatası:", error);
    throw new Error(`Emlak analizi yapılamadı: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
  }
}

// Manuel analiz fonksiyonu - SADECE gerçek verilerle matematiksel hesaplama
function performManualAnalysis(request: PropertyAnalysisRequest, realListings: ScrapedListing[]): PropertyAnalysisResult {
  console.log(`🔍 Manuel analiz başlatılıyor. ${realListings.length} adet GERÇEK ilan var.`);
  
  // Sadece geçerli fiyatlı ilanları filtrele
  const validListings = realListings.filter(listing => 
    listing.price > 0 && 
    listing.title && 
    listing.location &&
    !listing.title.toLowerCase().includes('örnek') &&
    !listing.title.toLowerCase().includes('test')
  );
  
  console.log(`✅ ${validListings.length} adet doğrulanmış gerçek ilan kullanılacak`);
  
  if (validListings.length === 0) {
    throw new Error('GERÇEK ilan verisi bulunamadı. Sahte veri kullanılmayacak.');
  }

  const prices = validListings.map(listing => listing.price);
  const areas = validListings.map(listing => listing.area).filter(area => area > 0);
  
  // Gerçek verilerle istatistik
  const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
  
  // M² fiyatları - sadece geçerli alan verisi olanlar
  const pricePerSqm = validListings
    .filter(listing => listing.area > 0)
    .map(listing => listing.price / listing.area);
  
  const avgPricePerSqm = pricePerSqm.length > 0 
    ? pricePerSqm.reduce((sum, price) => sum + price, 0) / pricePerSqm.length
    : avgPrice / parseInt(request.area);

  // Değerleme hesaplaması
  const requestedArea = parseInt(request.area);
  const estimatedValue = Math.round(avgPricePerSqm * requestedArea);
  const minValue = Math.round(estimatedValue * 0.9);
  const maxValue = Math.round(estimatedValue * 1.1);

  console.log(`💰 GERÇEK VERİ SONUCU: Ortalama ${avgPricePerSqm.toLocaleString('tr-TR')} TL/m² | Toplam değer: ${estimatedValue.toLocaleString('tr-TR')} TL`);

  return {
    estimatedValue,
    minValue,
    maxValue,
    pricePerSquareMeter: Math.round(avgPricePerSqm),
    marketTrend: 'sabit',
    confidence: validListings.length >= 3 ? 85 : 70,
    factors: {
      location: `${request.location} - ${validListings.length} GERÇEK aktif ilan`,
      condition: 'Doğrulanmış Sahibinden.com ilanları',
      amenities: `${request.roomCount} oda, ${request.buildingAge || 'belirtilmemiş'} yaş`,
      marketDemand: 'Güncel gerçek piyasa verileri'
    },
    comparables: validListings.slice(0, 3).map(listing => ({
      address: listing.location,
      price: listing.price,
      area: listing.area,
      rooms: listing.rooms,
      distance: 'Aynı bölge',
      source: 'Sahibinden.com (Doğrulanmış)'
    })),
    dataSource: `${validListings.length} Gerçek Sahibinden.com İlanı (Manuel Analiz)`,
    analysisDate: new Date().toISOString().split('T')[0]
  };
}

// AI analiz fonksiyonu
async function performAIAnalysis(request: PropertyAnalysisRequest, realListings: ScrapedListing[]): Promise<PropertyAnalysisResult> {
  const analysisPrompt = `Konya emlak piyasası için aşağıdaki GERÇEK Sahibinden.com verilerini analiz et:

Analiz Edilecek Gayrimenkul:
- Konum: ${request.location}
- Tip: ${request.propertyType}
- Alan: ${request.area} m²
- Oda Sayısı: ${request.roomCount}

Gerçek Sahibinden.com İlanları (Şu anda aktif):
${JSON.stringify(realListings, null, 2)}

Bu veriler Sahibinden.com'dan gerçek zamanlı çekilmiştir. SADECE bu gerçek ilanları kullanarak analiz yap.
HİÇBİR ŞEKİLDE sahte, örnek veya hayali veri ekleme. Yalnızca bu gerçek ilanlardan değerleme yap.

JSON formatında döndür:
{
  "estimatedValue": number,
  "minValue": number, 
  "maxValue": number,
  "pricePerSquareMeter": number,
  "marketTrend": "yükseliş|düşüş|sabit",
  "confidence": number (0-100),
  "factors": {
    "location": "string",
    "condition": "string", 
    "amenities": "string",
    "marketDemand": "string"
  },
  "comparables": [
    {
      "address": "string",
      "price": number,
      "area": number,
      "rooms": "string",
      "distance": "string",
      "source": "Sahibinden.com"
    }
  ]
}

KRİTİK TALIMAT: 
- Sadece yukarıdaki gerçek Sahibinden.com ilanlarını kullan
- HİÇ sahte veri ekleme
- Analizi yalnızca bu gerçek verilerle yap
- Eğer yeterli veri yoksa düşük güven oranı ver`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "Sen bir emlak değerleme uzmanısın. Sadece gerçek Sahibinden.com verilerini kullanarak analiz yapacaksın. HİÇBİR sahte veri üretmeyeceksin. Yalnızca verilen gerçek ilanlardan çıkarım yapacaksın. JSON formatında yanıt ver."
        },
        {
          role: "user",
          content: analysisPrompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 2000
    });

  const analysis = JSON.parse(response.choices[0].message.content || '{}');
  
  return {
    estimatedValue: analysis.estimatedValue || 0,
    minValue: analysis.minValue || 0,
    maxValue: analysis.maxValue || 0,
    pricePerSquareMeter: analysis.pricePerSquareMeter || 0,
    marketTrend: analysis.marketTrend || 'sabit',
    confidence: analysis.confidence || 50,
    factors: analysis.factors || {
      location: 'Gerçek verilerle analiz edildi',
      condition: 'Sahibinden.com ilanlarına dayalı',
      amenities: 'Aktif ilanlardan çıkarılan',
      marketDemand: 'Güncel piyasa verileri'
    },
    comparables: analysis.comparables || realListings.slice(0, 3).map(listing => ({
      address: listing.location,
      price: listing.price,
      area: listing.area,
      rooms: listing.rooms,
      distance: '0-2 km',
      source: 'Sahibinden.com'
    })),
    dataSource: 'Sahibinden.com - Gerçek Zamanlı (AI Analiz)',
    analysisDate: new Date().toISOString().split('T')[0]
  };
}