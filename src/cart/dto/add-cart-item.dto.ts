import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min } from 'class-validator';

export class AddCartItemDto {
  @ApiProperty({ example: 'clx...', description: 'Ürün ID' })
  @IsString()
  productId: string;

  @ApiProperty({ example: 2, description: 'Adet', default: 1 })
  @IsInt()
  @Min(1, { message: 'Adet en az 1 olmalıdır.' })
  quantity: number;
}
