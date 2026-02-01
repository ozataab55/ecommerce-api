import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class UpdateCartItemDto {
  @ApiProperty({ example: 3, description: 'Yeni adet' })
  @IsInt()
  @Min(1, { message: 'Adet en az 1 olmalıdır.' })
  quantity: number;
}
