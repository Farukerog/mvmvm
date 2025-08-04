import axios from 'axios';
import * as cheerio from 'cheerio';
import { chromium, Browser, Page } from 'playwright';

export interface ScrapedListing {
  id: string;
  title: string;
  price: number;
  area: number;
  rooms: string;
  location: string;
  url: string;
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
  console.log(`🎯 ADVANCED WEB SCRAPING: ${district}, ${roomCount}, ${area}m²`);
  
  // Method 1: Playwright ile güçlü scraping
  try {
    return await playwrightScraping(district, propertyType, area, roomCount);
  } catch (playwrightError) {
    console.log('⚠️ Playwright hatası, axios deneniyor...');
    
    // Method 2: Enhanced Axios fallback
    try {
      return await enhancedAxiosScraping(district, propertyType, area, roomCount);
    } catch (axiosError) {
      console.error('❌ Tüm scraping yöntemleri başarısız');
      throw new Error(`Web scraping başarısız: ${axiosError instanceof Error ? axiosError.message : 'Bilinmeyen hata'}`);
    }
  }
}

// Method 1: Playwright ile gerçek tarayıcı scraping
async function playwrightScraping(
  district: string,
  propertyType: string,
  area: string,
  roomCount: string
): Promise<ScrapedListing[]> {
  console.log('🚀 Playwright ile gerçek tarayıcı kullanılıyor...');
  
  let browser: Browser | null = null;
  let page: Page | null = null;
  
  try {
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--disable-blink-features=AutomationControlled',
        '--disable-features=VizDisplayCompositor'
      ]
    });
    
    page = await browser.newPage();
    
    // Anti-detection önlemleri
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    // JavaScript ile webdriver detection'ı engelle
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
    });
    
    const searchUrl = `https://www.sahibinden.com/satilik-daire/konya?a24_min=${area}&a24_max=${parseInt(area) + 30}`;
    console.log('🌐 Sayfa yükleniyor:', searchUrl);
    
    await page.goto(searchUrl, { 
      waitUntil: 'networkidle', 
      timeout: 30000 
    });
    
    // Captcha veya bot detection kontrolü
    const pageContent = await page.content();
    if (pageContent.includes('captcha') || pageContent.includes('bot')) {
      throw new Error('Bot detection algılandı');
    }
    
    // İlan listesini bekle
    await page.waitForSelector('.searchResultsItem', { timeout: 15000 });
    
    // 2-3 saniye bekle (insan benzeri davranış)
    await page.waitForTimeout(Math.random() * 2000 + 2000);
    
    // Sayfadan veri çıkar
    const listings = await page.evaluate(() => {
      const items = document.querySelectorAll('.searchResultsItem');
      const results: any[] = [];
      
      items.forEach((item, index) => {
        try {
          const titleElement = item.querySelector('.classifiedTitle');
          const priceElement = item.querySelector('.searchResultsPriceValue');
          const locationElement = item.querySelector('.searchResultsLocationValue');
          const detailsElement = item.querySelector('.searchResultsAttributeValue');
          
          if (titleElement && priceElement && locationElement) {
            const title = titleElement.textContent?.trim() || '';
            const priceText = priceElement.textContent?.trim() || '';
            const location = locationElement.textContent?.trim() || '';
            const details = detailsElement?.textContent?.trim() || '';
            const href = titleElement.getAttribute('href') || '';
            
            // Fiyat parse
            const price = parseInt(priceText.replace(/[^\d]/g, '')) || 0;
            
            // Alan parse
            const areaMatch = details.match(/(\d+)\s*m²/);
            const area = areaMatch ? parseInt(areaMatch[1]) : 0;
            
            // Oda sayısı parse
            const roomMatch = details.match(/(\d+\+\d+)/);
            const rooms = roomMatch ? roomMatch[1] : '';
            
            // Bina yaşı parse
            const ageMatch = details.match(/(\d+-\d+\s*yıl|\d+\s*yıl|Sıfır)/i);
            const buildingAge = ageMatch ? ageMatch[1] : 'Belirtilmemiş';
            
            // Kat parse
            const floorMatch = details.match(/(\d+\.?\s*[Kk]at|[Bb]odrum|[Çç]atı)/i);
            const floor = floorMatch ? floorMatch[1] : 'Belirtilmemiş';
            
            if (price > 0 && title && location) {
              results.push({
                id: href.split('/').pop() || `pw_${Date.now()}_${index}`,
                title,
                price,
                area: area || 120,
                rooms: rooms || '3+1',
                location,
                url: href.startsWith('http') ? href : `https://www.sahibinden.com${href}`,
                buildingAge,
                floor,
                date: new Date().toISOString().split('T')[0]
              });
            }
          }
        } catch (error) {
          console.log('Parse hatası:', error);
        }
      });
      
      return results;
    });
    
    await browser.close();
    
    if (listings.length === 0) {
      throw new Error('Playwright ile ilan bulunamadı');
    }
    
    console.log(`✅ Playwright: ${listings.length} gerçek ilan çekildi`);
    return listings.slice(0, 5);
    
  } catch (error) {
    if (browser) {
      await browser.close();
    }
    throw error;
  }
}

// Method 2: Gelişmiş Axios scraping
async function enhancedAxiosScraping(
  district: string,
  propertyType: string,
  area: string,
  roomCount: string
): Promise<ScrapedListing[]> {
  console.log('🔄 Enhanced Axios scraping...');
  
  const searchUrl = `https://www.sahibinden.com/satilik-daire/konya?a24_min=${area}&a24_max=${parseInt(area) + 30}`;
  console.log('📡 Axios URL:', searchUrl);
  
  // Rastgele user agent seç
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  ];
  
  const response = await axios.get(searchUrl, {
    headers: {
      'User-Agent': userAgents[Math.floor(Math.random() * userAgents.length)],
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
      'Accept-Encoding': 'gzip, deflate, br',
      'DNT': '1',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'cross-site',
      'Sec-Fetch-User': '?1',
      'Cache-Control': 'max-age=0',
      'Pragma': 'no-cache',
      'Referer': 'https://www.google.com/search?q=sahibinden+konya+daire'
    },
    timeout: 20000,
    maxRedirects: 5,
    validateStatus: function (status) {
      return status >= 200 && status < 400;
    }
  });
  
  const $ = cheerio.load(response.data);
  const listings: ScrapedListing[] = [];
  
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
        const price = parseInt(priceText.replace(/[^\d]/g, '')) || 0;
        const areaMatch = detailsText.match(/(\d+)\s*m²/);
        const areaValue = areaMatch ? parseInt(areaMatch[1]) : parseInt(area);
        const roomMatch = detailsText.match(/(\d+\+\d+)/);
        const roomValue = roomMatch ? roomMatch[1] : roomCount;
        const buildingAgeMatch = detailsText.match(/(\d+-\d+\s*yıl|\d+\s*yıl|Sıfır)/i);
        const buildingAgeValue = buildingAgeMatch ? buildingAgeMatch[1] : 'Belirtilmemiş';
        const floorMatch = detailsText.match(/(\d+\.?\s*[Kk]at|[Bb]odrum|[Çç]atı)/i);
        const floorValue = floorMatch ? floorMatch[1] : 'Belirtilmemiş';
        
        if (price > 0 && title && locationText) {
          const listing: ScrapedListing = {
            id: href.split('/').pop() || `ax_${Date.now()}_${index}`,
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
          console.log(`✅ AXIOS İLAN: ${title} | ${price.toLocaleString('tr-TR')} TL`);
        }
      }
    } catch (itemError) {
      console.log('❌ Parse hatası:', itemError);
    }
  });
  
  if (listings.length === 0) {
    throw new Error('Axios ile ilan bulunamadı');
  }
  
  console.log(`✅ Enhanced Axios: ${listings.length} ilan çekildi`);
  return listings.slice(0, 5);
}