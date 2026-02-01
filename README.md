# E-Ticaret Backend API

- **Ürün Yönetimi**: Ürün listesi, tekil ürün detayı
- **Sepet Yönetimi**: Session bazlı sepet (X-Cart-Id header), ekleme, çıkarma, adet güncelleme
- **Kimlik Doğrulama (JWT)**: Kayıt, giriş, korumalı endpoint (`/auth/me`)
- **Sipariş**: Sepetin siparişe dönüştürülmesi, toplam tutar hesaplama

## Teknolojiler

- NestJS 11, TypeScript
- PostgreSQL, Prisma 7
- OpenAPI (Swagger), class-validator, JWT (Passport)

## Kurulum

```bash
npm install
```

### Ortam Değişkenleri

Örnek `.env`:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ecommerce?schema=public"
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-key 
Secret key üretmek için terminal veya powershell(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_EXPIRES_IN=7d
```

### Veritabanı

```bash
# Prisma Client oluştur
npx prisma generate

# Migration (tabloları oluştur)
npx prisma migrate dev --name init

# Örnek ürün verisi (opsiyonel)
npx prisma db seed
```

## Çalıştırma

```bash
npm run start:dev

# Production
npm run build
npm run start:prod
```

Varsayılan adres: **http://localhost:3000**

## API Dokümantasyonu (Swagger)

Uygulama çalışırken:

- **Swagger UI**: http://localhost:3000/api/docs

## API Özeti

| Alan        | Endpoint | Açıklama |
|------------|----------|-----------|
| **Ürünler** | `GET /products` | Ürün listesi |
| | `GET /products/:id` | Tekil ürün detayı |
| **Sepet** | `GET /cart` | Sepeti listele (X-Cart-Id opsiyonel; yoksa yeni sepet) |
| | `POST /cart/items` | Sepete ürün ekle (body: `productId`, `quantity`) |
| | `DELETE /cart/items/:productId` | Sepetten ürün çıkar (X-Cart-Id gerekli) |
| | `PATCH /cart/items/:productId` | Adet güncelle (body: `quantity`, X-Cart-Id gerekli) |
| **Auth** | `POST /auth/register` | Kayıt (body: `email`, `password`, `name?`) |
| | `POST /auth/login` | Giriş (body: `email`, `password`) |
| | `GET /auth/me` | Giriş yapmış kullanıcı (Bearer token) |
| **Sipariş** | `POST /orders` | Sepeti siparişe dönüştür (body: `cartId`) |
| | `GET /orders/:id` | Sipariş detayı (Bearer token, kendi siparişi) |

### Sepet (Session) Kullanımı

- İlk istekte `X-Cart-Id` göndermeyin; yanıtta dönen `X-Cart-Id` header'ını saklayın.
- Sonraki sepet isteklerinde bu değeri `X-Cart-Id` header'ı ile gönderin.

## Proje Yapısı

```
src/
├── common/          # Global exception filter
├── prisma/          # PrismaService (global)
├── products/        # Ürün modülü (DTO, Service, Controller)
├── cart/            # Sepet modülü
├── auth/            # JWT auth (register, login, guard, strategy)
├── orders/          # Sipariş modülü
├── app.module.ts
└── main.ts          # ValidationPipe, Swagger, ExceptionFilter
```

- Controller / Service / DTO katmanları ayrı; iş mantığı service'te.
- DTO'larda class-validator ile validation; OpenAPI decorator'ları ile dokümantasyon.
- Hata yanıtları tutarlı (statusCode, message, path, timestamp).
```
# 1) cart oluştur (X-Cart-Id döner)
curl -i http://localhost:3000/cart

# 2) Sepete ürün ekle
curl -X POST http://localhost:3000/cart/items \
  -H "Content-Type: application/json" \
  -H "X-Cart-Id: <PASTE_FROM_RESPONSE_HEADER>" \
  -d '{"productId":"seed-product-1","quantity":2}'

# 3) Sipariş oluştur
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{"cartId":"<PASTE_CART_ID>"}'
```