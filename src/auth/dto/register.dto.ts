import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'kullanici@example.com' })
  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
  email: string;

  @ApiProperty({ example: 'GucluSifre123!', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır.' })
  @MaxLength(100)
  password: string;

  @ApiProperty({ example: 'Ahmet Yılmaz', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}
