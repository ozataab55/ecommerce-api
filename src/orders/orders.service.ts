import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CartRepository } from '../cart/cart.repository';
import { OrdersRepository } from './orders.repository';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto, OrderItemResponseDto } from './dto/order-response.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartRepository: CartRepository,
    private readonly ordersRepository: OrdersRepository,
  ) {}

  /**
   * Sepeti siparişe dönüştürür.
   * Toplam tutar hesaplanır, Order ve OrderItem kayıtları oluşturulur.
   */
  async create(
    dto: CreateOrderDto,
    userId?: string,
  ): Promise<OrderResponseDto> {
    const cart = await this.cartRepository.findCartByIdWithItems(dto.cartId);

    if (!cart) {
      throw new NotFoundException(`Sepet bulunamadı. (id: ${dto.cartId})`);
    }

    if (cart.items.length === 0) {
      throw new BadRequestException(
        'Sepet boş. Sipariş oluşturmak için sepete ürün ekleyin.',
      );
    }

    let totalAmount = 0;
    const orderItemsData: {
      productId: string;
      quantity: number;
      unitPrice: number;
    }[] = [];

    for (const item of cart.items) {
      const price = Number(item.product.price);
      const lineTotal = price * item.quantity;
      totalAmount += lineTotal;

      if (item.quantity > item.product.stock) {
        throw new BadRequestException(
          `Yetersiz stok: "${item.product.name}". Mevcut: ${item.product.stock}, İstenen: ${item.quantity}`,
        );
      }

      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: price,
      });
    }

    const order = await this.prisma.$transaction(async (tx) => {
      return this.ordersRepository.createOrderWithItemsAndDecrementStock(tx, {
        userId: userId ?? null,
        sessionId: cart.sessionId,
        totalAmount,
        items: orderItemsData,
      });
    });

    if (!order) throw new NotFoundException('Sipariş oluşturulamadı.');

    const items: OrderItemResponseDto[] = order.items.map((item) => {
      const unitPrice = Number(item.unitPrice);
      return {
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

    return {
      id: order.id,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      items,
      createdAt: order.createdAt,
    };
  }

  /** Sipariş detayı */
  async findOne(orderId: string, userId?: string): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findOrderByIdWithItems(orderId);

    if (!order) {
      throw new NotFoundException(`Sipariş bulunamadı. (id: ${orderId})`);
    }

    if (userId && order.userId && order.userId !== userId) {
      throw new NotFoundException(`Sipariş bulunamadı. (id: ${orderId})`);
    }

    const items: OrderItemResponseDto[] = order.items.map((item) => {
      const unitPrice = Number(item.unitPrice);
      return {
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

    return {
      id: order.id,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      items,
      createdAt: order.createdAt,
    };
  }
}
