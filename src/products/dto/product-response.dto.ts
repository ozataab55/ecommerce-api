import { ApiProperty } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 'clx...', description: 'Ürün benzersiz kimliği' })
  id: string;

  @ApiProperty({ example: 'Kablosuz Kulaklık' })
  name: string;

  @ApiProperty({ example: 'Yüksek ses kalitesi...' })
  description: string;

  @ApiProperty({ example: 299.99 })
  price: number;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  imageUrl: string;

  @ApiProperty({ example: 50 })
  stock: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
