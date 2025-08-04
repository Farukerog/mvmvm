# MVM Gayrimenkul - GitHub Export ve Deployment Rehberi

## ADIM 1: Replit'ten GitHub'a Export

### 1.1 GitHub Hesabı Hazırlığı
- GitHub.com'da hesabınız yoksa oluşturun
- Varsa giriş yapın

### 1.2 Replit'te GitHub Bağlantısı
1. Sol panelde "Version control" ikonuna tıklayın (git dalı simgesi)
2. "Connect to GitHub" butonuna tıklayın
3. GitHub'da yetkilendirme yapın
4. "Create GitHub repo" seçin
5. Repository adı: `mvm-gayrimenkul` (veya istediğiniz ad)
6. Public/Private seçin (önerim: Private)
7. "Create repo" tıklayın

### 1.3 Kod Push Etme
1. Commit message yazın: "Initial commit - MVM Gayrimenkul website"
2. "Commit & push" butonuna tıklayın
3. Tüm dosyalar GitHub'a yüklenecek

## ADIM 2: Hosting Seçenekleri ve Kurulum

### SEÇENEK A: Vercel (Önerilen - Kolay)

#### 2.1 Vercel Hesap Oluşturma
1. vercel.com'a gidin
2. "Sign up" > "Continue with GitHub" seçin
3. GitHub hesabınızla giriş yapın

#### 2.2 Proje Import Etme
1. Vercel dashboard'da "New Project" 
2. GitHub repository'nizi seçin: `mvm-gayrimenkul`
3. "Import" tıklayın

#### 2.3 Vercel Ayarları
```
Framework Preset: Other
Build Command: npm run build
Output Directory: dist/public
Install Command: npm install
Development Command: npm run dev
```

#### 2.4 Environment Variables (Çevre Değişkenleri)
Vercel'de "Environment Variables" bölümünde ekleyin:
```
DATABASE_URL=postgresql://username:password@hostname:5432/database
SESSION_SECRET=your-very-secret-key-here
REPL_ID=your-domain-name
ISSUER_URL=https://replit.com/oidc
REPLIT_DOMAINS=your-vercel-domain.vercel.app
OPENAI_API_KEY=sk-your-openai-key
NODE_ENV=production
```

### SEÇENEK B: Railway

#### 2.1 Railway Hesap
1. railway.app'e gidin
2. GitHub ile giriş yapın

#### 2.2 Proje Oluşturma
1. "New Project" > "Deploy from GitHub repo"
2. Repository'nizi seçin
3. Otomatik deploy başlar

#### 2.3 Environment Variables
Railway dashboard'da "Variables" sekmesinde aynı değişkenleri ekleyin

### SEÇENEK C: DigitalOcean App Platform

#### 2.1 DigitalOcean Hesap
1. digitalocean.com'da hesap açın
2. "App Platform" seçin

#### 2.2 Uygulama Oluşturma
1. "Create App" > "GitHub" seçin
2. Repository'nizi bağlayın
3. Build ayarları yapın

## ADIM 3: Veritabanı Kurulumu

### 3.1 PostgreSQL Veritabanı Oluşturma

#### Vercel için:
1. Vercel dashboard'da "Storage" sekmesi
2. "Create Database" > "Postgres" 
3. Database bilgilerini kopyalayın

#### Railway için:
1. Railway dashboard'da "New" > "Database" > "PostgreSQL"
2. Connection string'i kopyalayın

#### DigitalOcean için:
1. "Databases" sekmesi > "Create Database"
2. PostgreSQL seçin

### 3.2 Veritabanı Migration
```bash
# Lokal olarak
npm install -g drizzle-kit
export DATABASE_URL="your-new-database-url"
npx drizzle-kit push
```

## ADIM 4: Domain ve SSL

### 4.1 Custom Domain (İsteğe Bağlı)
- Hosting panelinde "Domains" bölümü
- Kendi domain'inizi ekleyin
- DNS ayarlarını yapın

### 4.2 SSL Sertifikası
- Vercel/Railway/DO otomatik SSL sağlar
- Custom domain için Let's Encrypt otomatik

## ADIM 5: Önemli Ayarlamalar

### 5.1 REPLIT_DOMAINS Güncelleme
Environment variables'da:
```
REPLIT_DOMAINS=yeni-domain.vercel.app,localhost
```

### 5.2 Session Secret
Güvenli bir secret oluşturun:
```bash
# Terminal'de
openssl rand -hex 32
```

### 5.3 File Upload Ayarları
Hosting sağlayıcısında file upload limit kontrolü

## ADIM 6: Test ve Deployment

### 6.1 Build Test
```bash
npm run build
npm start
```

### 6.2 Deployment Test
1. Hosting'te deploy edin
2. Ana sayfayı kontrol edin
3. Login sistemini test edin
4. Contact form test edin
5. Admin panel test edin

## ADIM 7: Monitoring ve Maintenance

### 7.1 Logs Kontrol
- Hosting panelinde "Logs" bölümü
- Hata varsa kontrol edin

### 7.2 Performance
- Vercel Analytics açın
- Loading time kontrol edin

## Karşılaşabileceğiniz Sorunlar ve Çözümler

### Sorun 1: Replit Auth Çalışmıyor
```javascript
// server/replitAuth.ts dosyasında
// REPLIT_DOMAINS değişkenini yeni domain ile güncelleyin
```

### Sorun 2: File Upload Çalışmıyor
```javascript
// Hosting'te uploads klasörü için write permission
// Veya cloud storage (AWS S3, Cloudinary) entegrasyonu
```

### Sorun 3: Database Connection Error
```
// DATABASE_URL'in doğru formatını kontrol edin
// postgresql://username:password@host:port/database
```

Bu rehberi takip ederek sitenizi başarıyla GitHub'a export edip istediğiniz hosting'te yayınlayabilirsiniz!