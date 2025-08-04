# MVM Gayrimenkul - Manuel Deployment Rehberi

## 📁 Dosyaları İndirme Seçenekleri

### Seçenek 1: ZIP İndirme (En Kolay)
1. Sol panelde "⋮" (3 nokta) menüsüne tıklayın
2. "Download as ZIP" seçin
3. Tüm proje dosyaları indirilir

### Seçenek 2: Git Clone (Önerilen)
```bash
git clone https://github.com/username/mvm-gayrimenkul.git
cd mvm-gayrimenkul
```

## 🖥️ Lokal Çalıştırma

### Gereksinimler
- Node.js 18+ 
- PostgreSQL 15+
- npm veya yarn

### Kurulum Adımları
```bash
# 1. Dependencies kur
npm install

# 2. Environment variables oluştur
cp .env.example .env.local

# 3. Database setup
createdb mvm_gayrimenkul
npm run db:push

# 4. Development başlat
npm run dev
```

### Environment Variables (.env.local)
```
DATABASE_URL=postgresql://username:password@localhost:5432/mvm_gayrimenkul
SESSION_SECRET=your-secure-secret-key
OPENAI_API_KEY=sk-your-openai-key
NODE_ENV=development
REPL_ID=local-development
ISSUER_URL=http://localhost:5000
REPLIT_DOMAINS=localhost:5000
```

## 🌐 Production Deployment Seçenekleri

### Vercel (Önerilen)
```bash
# Vercel CLI kur
npm i -g vercel

# Deploy et
vercel

# Environment variables ekle
vercel env add DATABASE_URL
vercel env add SESSION_SECRET
vercel env add OPENAI_API_KEY
```

### Railway
1. railway.app'e git hesabınla giriş yap
2. "Deploy from GitHub repo" seç
3. Environment variables ekle
4. Otomatik deploy

### DigitalOcean App Platform
1. GitHub repo'yu bağla
2. Build settings: `npm run build`
3. Run command: `npm start`
4. Environment variables ekle

### VPS (Ubuntu/CentOS)
```bash
# Node.js kur
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PostgreSQL kur
sudo apt install postgresql postgresql-contrib

# PM2 (Process Manager)
npm install -g pm2

# Proje setup
npm install
npm run build
pm2 start dist/index.js --name "mvm-gayrimenkul"

# Nginx reverse proxy
sudo apt install nginx
# /etc/nginx/sites-available/mvm-gayrimenkul config ekle
```

## 🔒 Güvenlik Ayarları

### SSL Sertifikası (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### Firewall
```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

## 📊 Monitoring

### PM2 Process Monitoring
```bash
pm2 status
pm2 logs mvm-gayrimenkul
pm2 restart mvm-gayrimenkul
```

### Database Backup
```bash
# Backup
pg_dump mvm_gayrimenkul > backup.sql

# Restore
psql mvm_gayrimenkul < backup.sql
```

## 🚨 Önemli Notlar

1. **Auth Sistemi**: Replit Auth kullanıyor, production'da farklı auth sistemi gerekebilir
2. **File Upload**: uploads/ klasörü için write permission gerekli
3. **Environment Variables**: Tüm secret değerleri güvenli şekilde saklayın
4. **Database**: Production'da managed PostgreSQL kullanın (AWS RDS, Railway, etc.)
5. **Domain**: REPLIT_DOMAINS değişkenini yeni domain'iniz ile güncelleyin

## 🔧 Troubleshooting

### Common Issues
- **Port 5000 kullanımda**: `sudo lsof -i :5000` ile kontrol edin
- **Database connection error**: CONNECTION_URL formatını kontrol edin
- **File permission error**: `sudo chown -R www-data:www-data uploads/`
- **SSL error**: Certbot renewal: `sudo certbot renew`