import { ApiProperty } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty({ description: 'JWT access token' })
  accessToken: string;

  @ApiProperty({ description: 'Token süresi (örn: 7d)' })
  expiresIn: string;

  @ApiProperty({ description: 'Kullanıcı bilgisi' })
  user: {
    id: string;
    email: string;
    name: string | null;
  };
}
