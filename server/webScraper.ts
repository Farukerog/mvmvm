import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedListing {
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

export async function scrapeRealSahibindenListings(
  district: string,
  propertyType: string,
  area: string,
  roomCount: string
): Promise<ScrapedListing[]> {
  try {
    console.log('Gerçek web scraping başlatılıyor...');
    
    // Sahibinden.com URL oluştur
    const baseUrl = 'https://www.sahibinden.com/satilik-daire';
    const searchParams = new URLSearchParams({
      'query_text': `${district} ${area}m² ${roomCount}`,
      'category_facet': 'emlak',
      'subcategory_facet': 'konut',
      'city': 'konya',
      'district': district.toLowerCase()
    });
    
    const searchUrl = `${baseUrl}?${searchParams.toString()}`;
    console.log('Sahibinden.com URL:', searchUrl);
    
    // Gelişmiş headers ile bot korumasını aşmaya çalış
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Cache-Control': 'max-age=0',
        'Referer': 'https://www.google.com/'
      },
      timeout: 15000,
      maxRedirects: 5,
      validateStatus: function (status) {
        return status >= 200 && status < 300;
      }
    });
    
    const $ = cheerio.load(response.data);
    const listings: ScrapedListing[] = [];
    
    // Sahibinden.com ilan kartlarını bul
    $('.searchResultsItem').each((index, element) => {
      try {
        const $item = $(element);
        
        const title = $item.find('.classifiedTitle').text().trim();
        const priceText = $item.find('.searchResultsPriceValue').text().trim();
        const locationText = $item.find('.searchResultsLocationValue').text().trim();
        const detailsText = $item.find('.searchResultsAttributeValue').text().trim();
        const linkElement = $item.find('.classifiedTitle');
        const href = linkElement.attr('href');
        
        if (title && priceText && href) {
          // Fiyatı parse et
          const price = parseInt(priceText.replace(/[^\d]/g, '')) || 0;
          
          // Alan bilgisini parse et
          const areaMatch = detailsText.match(/(\d+)\s*m²/);
          const areaValue = areaMatch ? parseInt(areaMatch[1]) : parseInt(area);
          
          // Oda sayısını parse et
          const roomMatch = detailsText.match(/(\d+\+\d+)/);
          const roomValue = roomMatch ? roomMatch[1] : roomCount;
          
          // Bina yaşı
          const buildingAgeMatch = detailsText.match(/(\d+-\d+\s*yıl|\d+\s*yıl|Sıfır)/i);
          const buildingAgeValue = buildingAgeMatch ? buildingAgeMatch[1] : 'Belirtilmemiş';
          
          // Kat bilgisi
          const floorMatch = detailsText.match(/(\d+\.?\s*[Kk]at|[Bb]odrum|[Çç]atı)/i);
          const floorValue = floorMatch ? floorMatch[1] : 'Belirtilmemiş';
          
          // Gerçek veri doğrulaması
          if (price > 0 && title && locationText) {
            const listing: ScrapedListing = {
              id: href.split('/').pop() || `listing-${index}`,
              title,
              price,
              area: areaValue,
              rooms: roomValue,
              location: locationText || `${district}, Konya`,
              url: href.startsWith('http') ? href : `https://www.sahibinden.com${href}`,
              buildingAge: buildingAgeValue,
              floor: floorValue,
              date: new Date().toISOString().split('T')[0]
            };
            
            listings.push(listing);
            console.log(`✅ GERÇEK İLAN: ${title} | ${price.toLocaleString('tr-TR')} TL | ${locationText}`);
          } else {
            console.log(`❌ Geçersiz ilan atlandı: ${title || 'başlık yok'} | ${price || 'fiyat yok'} TL`);
          }
        }
      } catch (itemError) {
        console.log('Ilan parse hatası:', itemError);
      }
    });
    
    console.log(`Toplam ${listings.length} gerçek ilan bulundu`);
    
    // Sadece geçerli ilanları döndür
    const validListings = listings.filter(listing => 
      listing.price > 0 && 
      listing.title.length > 0 &&
      listing.url.includes('sahibinden.com')
    );
    
    console.log(`${validListings.length} geçerli ilan filtrelendi`);
    
    return validListings.slice(0, 5); // İlk 5 ilan
    
  } catch (error) {
    console.error('❌ Web scraping hatası:', error);
    
    // HATA DURUMUNDA ASLA SAHTE VERİ DÖNDÜRME
    throw new Error(`Sahibinden.com'dan gerçek veriler çekilemedi: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}. Sahte veri kullanılmayacak.`);
  }
}