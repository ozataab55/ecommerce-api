import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL ortam değişkeni tanımlı değil.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.product.upsert({
    where: { id: 'seed-product-1' },
    update: {},
    create: {
      id: 'seed-product-1',
      name: 'Kablosuz Kulaklık',
      description: 'Yüksek ses kalitesi, 20 saat pil ömrü, gürültü önleyici.',
      price: 299.99,
      imageUrl: 'https://picsum.photos/seed/headphone/400/400',
      stock: 50,
    },
  });
  await prisma.product.upsert({
    where: { id: 'seed-product-2' },
    update: {},
    create: {
      id: 'seed-product-2',
      name: 'Mekanik Klavye',
      description: 'RGB aydınlatmalı, Cherry MX switch, ergonomik tasarım.',
      price: 599.5,
      imageUrl: 'https://picsum.photos/seed/keyboard/400/400',
      stock: 30,
    },
  });
  await prisma.product.upsert({
    where: { id: 'seed-product-3' },
    update: {},
    create: {
      id: 'seed-product-3',
      name: 'USB-C Hub',
      description: '7-in-1, 100W PD, HDMI 4K, SD kart okuyucu.',
      price: 249.0,
      imageUrl: 'https://picsum.photos/seed/hub/400/400',
      stock: 100,
    },
  });
  console.log('Seed tamamlandı.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
