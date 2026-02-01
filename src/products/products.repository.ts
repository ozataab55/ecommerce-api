import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** Ürün verisi için veri erişim katmanı (Repository) */
@Injectable()
export class ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany() {
    return this.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findUnique(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
    });
  }
}
