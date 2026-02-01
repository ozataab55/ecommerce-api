import { ApiProperty } from '@nestjs/swagger';

export class OrderItemResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  productId: string;

  @ApiProperty()
  productName: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty({ description: 'Birim fiyat (sipariş anındaki)' })
  unitPrice: number;

  @ApiProperty({ description: 'Satır toplamı' })
  lineTotal: number;
}

export class OrderResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ description: 'Sipariş toplam tutarı' })
  totalAmount: number;

  @ApiProperty({ example: 'PENDING' })
  status: string;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items: OrderItemResponseDto[];

  @ApiProperty()
  createdAt: Date;
}
