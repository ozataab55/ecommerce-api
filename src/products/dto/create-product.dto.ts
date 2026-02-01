import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsUrl, Min, MinLength, MaxLength } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Kablosuz Kulaklık', description: 'Ürün adı' })
  @IsString()
  @MinLength(1, { message: 'Ürün adı boş olamaz.' })
  @MaxLength(255)
  name: string;

  @ApiProperty({ example: 'Yüksek ses kalitesi, 20 saat pil ömrü', description: 'Ürün açıklaması' })
  @IsString()
  @MaxLength(2000)
  description: string;

  @ApiProperty({ example: 299.99, description: 'Ürün fiyatı (TL)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0, { message: 'Fiyat 0\'dan küçük olamaz.' })
  price: number;

  @ApiProperty({ example: 'https://example.com/image.jpg', description: 'Ürün görsel URL' })
  @IsUrl({}, { message: 'Geçerli bir görsel URL giriniz.' })
  imageUrl: string;

  @ApiProperty({ example: 50, description: 'Stok miktarı', default: 0 })
  @IsNumber()
  @Min(0, { message: 'Stok 0\'dan küçük olamaz.' })
  stock: number;
}
