import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';

@Injectable()
export class CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findCartById(id: string) {
    return this.prisma.cart.findUnique({
      where: { id },
    });
  }

  async findCartByIdWithItems(id: string) {
    return this.prisma.cart.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true },
        },
      },
    });
  }

  async createCart(sessionId?: string) {
    return this.prisma.cart.create({
      data: { sessionId: sessionId ?? undefined },
    });
  }

  async upsertCartItem(cartId: string, dto: AddCartItemDto) {
    return this.prisma.cartItem.upsert({
      where: {
        cartId_productId: { cartId, productId: dto.productId },
      },
      create: {
        cartId,
        productId: dto.productId,
        quantity: dto.quantity,
      },
      update: {
        quantity: { increment: dto.quantity },
      },
    });
  }

  async deleteCartItems(cartId: string, productId: string) {
    return this.prisma.cartItem.deleteMany({
      where: { cartId, productId },
    });
  }

  async updateCartItemQuantity(cartId: string, productId: string, quantity: number) {
    return this.prisma.cartItem.update({
      where: {
        cartId_productId: { cartId, productId },
      },
      data: { quantity },
    });
  }
}
