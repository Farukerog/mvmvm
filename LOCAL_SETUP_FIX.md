# MVM Gayrimenkul - Lokal Kurulum Sorunu Çözümü

## Problem
Apache web server dosyaları gösteriyor, Node.js uygulaması çalışmıyor.

## Çözüm Adımları

### 1. Apache'yi Durdur
```bash
# Windows (XAMPP)
# XAMPP Control Panel'den Apache'yi stop et

# Linux/Mac
sudo systemctl stop apache2
# veya
sudo service apache2 stop
```

### 2. Port Kontrolü
```bash
# Port 80 ve 5000'i kontrol et
netstat -tlnp | grep :80
netstat -tlnp | grep :5000

# Port 80'i kullanan process'i sonlandır
sudo lsof -ti:80 | xargs sudo kill -9
```

### 3. Node.js Uygulamasını Başlat
```bash
cd /path/to/MVMKonut
npm install
npm run dev
```

### 4. Tarayıcıda Doğru Adresi Aç
- http://localhost:5000 (Node.js dev server)
- http://localhost:3000 (eğer farklı port kullanıyorsa)

## Environment Variables Kontrol

### .env.local dosyası oluştur:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/mvm_gayrimenkul
SESSION_SECRET=your-secret-key-here
OPENAI_API_KEY=sk-your-openai-key
NODE_ENV=development
REPL_ID=local-development
ISSUER_URL=http://localhost:5000
REPLIT_DOMAINS=localhost:5000
```

## Database Setup

### PostgreSQL kurulumu:
```bash
# Windows
# PostgreSQL installer indir ve kur

# Mac
brew install postgresql
brew services start postgresql

# Linux
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Database oluştur:
```bash
# PostgreSQL'e giriş
sudo -u postgres psql

# Database oluştur
CREATE DATABASE mvm_gayrimenkul;
CREATE USER mvmuser WITH PASSWORD 'mvmpassword';
GRANT ALL PRIVILEGES ON DATABASE mvm_gayrimenkul TO mvmuser;
\q
```

### Schema migration:
```bash
npm run db:push
```

## Alternatif: Docker ile Çalıştırma

### Dockerfile oluştur:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Docker Compose:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/mvm_gayrimenkul
    depends_on:
      - db
  
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: mvm_gayrimenkul
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Docker ile başlat:
```bash
docker-compose up
```