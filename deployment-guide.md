# MVM Gayrimenkul Deployment Rehberi

## Replit Deploy (Önerilen)

1. Replit editörde "Deploy" butonuna tıklayın
2. Autoscale Deployment seçin (web uygulamaları için ideal)
3. Domain ayarları yapın
4. Deploy butonuna basın

## Manuel Deployment için Gereksinimler

### Çevre Değişkenleri
```
DATABASE_URL=postgresql://...
SESSION_SECRET=your-secret-key
REPL_ID=your-repl-id
ISSUER_URL=https://replit.com/oidc
REPLIT_DOMAINS=your-domain.com
OPENAI_API_KEY=sk-...
```

### Node.js Hosting (Vercel, Railway, etc.)
1. Kod dosyalarını indirin
2. PostgreSQL veritabanı oluşturun
3. Çevre değişkenlerini ayarlayın
4. `npm install && npm run build` çalıştırın
5. `npm start` ile başlatın

### Gerekli Portlar
- HTTP: 5000 (veya NODE_ENV=production için 80/443)

### Veritabanı Migrasyonu
- Mevcut veritabanından export alın
- Yeni sunucuda import edin
- `npm run db:push` çalıştırın

### SSL Sertifikası
- Let's Encrypt kullanın
- Cloudflare proxy önerilir

## Önemli Notlar

⚠️ **Replit Auth**: Sistem Replit OAuth ile entegre. Farklı auth sistemi gerekebilir.
⚠️ **Domain Ayarları**: REPLIT_DOMAINS değişkenini yeni domain ile güncelleyin.
⚠️ **File Upload**: uploads/ klasörü için write permission gerekli.