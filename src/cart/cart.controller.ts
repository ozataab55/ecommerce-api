import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Headers,
  Res,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiHeader } from '@nestjs/swagger';
import type { Response } from 'express';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartResponseDto } from './dto/cart-item-response.dto';

const CART_ID_HEADER = 'x-cart-id';
const CART_ID_HEADER_DESC = 'Sepet ID (session). İlk istekte boş bırakılabilir; yanıtta dönen değer sonraki isteklerde kullanılır.';

@ApiTags('cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Sepetteki ürünleri listeler' })
  @ApiHeader({ name: CART_ID_HEADER, required: false, description: CART_ID_HEADER_DESC })
  @ApiResponse({ status: 200, description: 'Sepet içeriği.' })
  @ApiResponse({ status: 404, description: 'Sepet bulunamadı.' })
  async getCart(
    @Headers(CART_ID_HEADER) cartId: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CartResponseDto> {
    const { id } = await this.cartService.getOrCreateCart(cartId);
    if (!cartId) res.setHeader(CART_ID_HEADER, id);
    return this.cartService.getCart(id);
  }

  @Post('items')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sepete ürün ekler' })
  @ApiHeader({ name: CART_ID_HEADER, required: false, description: CART_ID_HEADER_DESC })
  @ApiResponse({ status: 201, description: 'Ürün eklendi, güncel sepet döner.' })
  @ApiResponse({ status: 400, description: 'Geçersiz istek veya yetersiz stok.' })
  @ApiResponse({ status: 404, description: 'Ürün veya sepet bulunamadı.' })
  async addItem(
    @Headers(CART_ID_HEADER) cartId: string | undefined,
    @Body() dto: AddCartItemDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CartResponseDto> {
    const { id } = await this.cartService.getOrCreateCart(cartId);
    if (!cartId) res.setHeader(CART_ID_HEADER, id);
    return this.cartService.addItem(id, dto);
  }

  @Delete('items/:productId')
  @ApiOperation({ summary: 'Sepetten ürün çıkarır' })
  @ApiHeader({ name: CART_ID_HEADER, required: true, description: CART_ID_HEADER_DESC })
  @ApiResponse({ status: 200, description: 'Ürün çıkarıldı, güncel sepet döner.' })
  @ApiResponse({ status: 400, description: 'Sepet ID (X-Cart-Id) gerekli.' })
  @ApiResponse({ status: 404, description: 'Sepet bulunamadı.' })
  async removeItem(
    @Headers(CART_ID_HEADER) cartId: string | undefined,
    @Param('productId') productId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CartResponseDto> {
    if (!cartId) {
      throw new BadRequestException('Sepet ID gerekli. X-Cart-Id header ile gönderin.');
    }
    const { id } = await this.cartService.getOrCreateCart(cartId);
    return this.cartService.removeItem(id, productId);
  }

  @Patch('items/:productId')
  @ApiOperation({ summary: 'Sepetteki ürün adedini günceller' })
  @ApiHeader({ name: CART_ID_HEADER, required: true, description: CART_ID_HEADER_DESC })
  @ApiResponse({ status: 200, description: 'Adet güncellendi, güncel sepet döner.' })
  @ApiResponse({ status: 400, description: 'Sepet ID gerekli veya yetersiz stok.' })
  @ApiResponse({ status: 404, description: 'Sepet veya ürün bulunamadı.' })
  async updateItemQuantity(
    @Headers(CART_ID_HEADER) cartId: string | undefined,
    @Param('productId') productId: string,
    @Body() dto: UpdateCartItemDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CartResponseDto> {
    if (!cartId) {
      throw new BadRequestException('Sepet ID gerekli. X-Cart-Id header ile gönderin.');
    }
    const { id } = await this.cartService.getOrCreateCart(cartId);
    return this.cartService.updateItemQuantity(id, productId, dto.quantity);
  }
}
