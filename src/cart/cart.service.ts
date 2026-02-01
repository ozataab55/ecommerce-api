import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CartRepository } from './cart.repository';
import { ProductsRepository } from '../products/products.repository';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import {
  CartResponseDto,
  CartItemResponseDto,
  CartItemProductDto,
} from './dto/cart-item-response.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async getOrCreateCart(cartId?: string): Promise<{ id: string }> {
    if (cartId) {
      const cart = await this.cartRepository.findCartById(cartId);
      if (cart) return { id: cart.id };
    }
    const cart = await this.cartRepository.createCart(cartId ?? undefined);
    return { id: cart.id };
  }

  /** Sepete ürün ekler veya adedi günceller */
  async addItem(
    cartId: string,
    dto: AddCartItemDto,
  ): Promise<CartResponseDto> {
    await this.ensureCartExists(cartId);
    const product = await this.productsRepository.findUnique(dto.productId);
    if (!product) {
      throw new NotFoundException(`Ürün bulunamadı. (id: ${dto.productId})`);
    }
    if (product.stock < dto.quantity) {
      throw new BadRequestException(
        `Yetersiz stok. Mevcut: ${product.stock}, İstenen: ${dto.quantity}`,
      );
    }

    await this.cartRepository.upsertCartItem(cartId, dto);
    return this.getCart(cartId);
  }

  async removeItem(cartId: string, productId: string): Promise<CartResponseDto> {
    await this.ensureCartExists(cartId);
    await this.cartRepository.deleteCartItems(cartId, productId);
    return this.getCart(cartId);
  }

  async updateItemQuantity(
    cartId: string,
    productId: string,
    quantity: number,
  ): Promise<CartResponseDto> {
    await this.ensureCartExists(cartId);
    const product = await this.productsRepository.findUnique(productId);
    if (!product) {
      throw new NotFoundException(`Ürün bulunamadı. (id: ${productId})`);
    }
    if (product.stock < quantity) {
      throw new BadRequestException(
        `Yetersiz stok. Mevcut: ${product.stock}, İstenen: ${quantity}`,
      );
    }

    await this.cartRepository.updateCartItemQuantity(cartId, productId, quantity);
    return this.getCart(cartId);
  }

  async getCart(cartId: string): Promise<CartResponseDto> {
    await this.ensureCartExists(cartId);
    const cart = await this.cartRepository.findCartByIdWithItems(cartId);
    if (!cart) throw new NotFoundException('Sepet bulunamadı.');

    const items: CartItemResponseDto[] = cart.items.map((item) => {
      const price = Number(item.product.price);
      const lineTotal = price * item.quantity;
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        product: {
          id: item.product.id,
          name: item.product.name,
          price,
          imageUrl: item.product.imageUrl,
          stock: item.product.stock,
        } as CartItemProductDto,
        lineTotal,
      };
    });

    const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);

    return {
      cartId: cart.id,
      items,
      totalAmount,
    };
  }

  private async ensureCartExists(cartId: string): Promise<void> {
    const cart = await this.cartRepository.findCartById(cartId);
    if (!cart) {
      throw new NotFoundException(`Sepet bulunamadı. (id: ${cartId})`);
    }
  }
}
