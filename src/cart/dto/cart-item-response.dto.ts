import { ApiProperty } from '@nestjs/swagger';

export class CartItemProductDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  imageUrl: string;

  @ApiProperty()
  stock: number;
}

export class CartItemResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  productId: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty({ type: CartItemProductDto })
  product: CartItemProductDto;

  @ApiProperty({ description: 'Satır toplamı (price * quantity)' })
  lineTotal: number;
}

export class CartResponseDto {
  @ApiProperty()
  cartId: string;

  @ApiProperty({ type: [CartItemResponseDto] })
  items: CartItemResponseDto[];

  @ApiProperty({ description: 'Sepet toplam tutarı' })
  totalAmount: number;
}
