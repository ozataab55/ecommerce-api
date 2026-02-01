import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateOrderData {
  userId?: string | null;
  sessionId?: string | null;
  totalAmount: number;
  items: { productId: string; quantity: number; unitPrice: number }[];
}

/** Sipariş verisi için veri erişim katmanı (Repository) */
@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Transaction içinde sipariş oluşturur, kalemleri yazar ve stok düşer.
   * @param tx Prisma transaction client (prisma.$transaction callback'inden)
   */
  async createOrderWithItemsAndDecrementStock(
    tx: Pick<PrismaService, 'order' | 'orderItem' | 'product'>,
    data: CreateOrderData,
  ) {
    const newOrder = await tx.order.create({
      data: {
        userId: data.userId ?? null,
        sessionId: data.sessionId ?? null,
        totalAmount: data.totalAmount,
        status: 'PENDING',
      },
    });

    await tx.orderItem.createMany({
      data: data.items.map((row) => ({
        orderId: newOrder.id,
        productId: row.productId,
        quantity: row.quantity,
        unitPrice: row.unitPrice,
      })),
    });

    for (const row of data.items) {
      await tx.product.update({
        where: { id: row.productId },
        data: { stock: { decrement: row.quantity } },
      });
    }

    return tx.order.findUnique({
      where: { id: newOrder.id },
      include: { items: { include: { product: true } } },
    });
  }

  async findOrderByIdWithItems(orderId: string) {
    return this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    });
  }
}
