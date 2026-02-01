import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({ example: 'clx...', description: 'Siparişe dönüştürülecek sepet ID (X-Cart-Id)' })
  @IsString()
  cartId: string;
}
